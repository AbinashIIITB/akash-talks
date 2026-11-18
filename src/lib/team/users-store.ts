// Team accounts (table admin_users). Server-only. Invites are single-use links; only a hash of the token is stored.
import { createHash, randomBytes } from 'crypto';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { CmsStoreError, assertReady, toStoreError } from '@/lib/cms/store';
import type { Role } from '@/lib/security/session-token';
import { hashPassword, passwordProblem, verifyPassword } from '@/lib/security/password';

export const ROLES: Role[] = ['owner', 'editor', 'leads'];
export const LEADS_SCOPES = ['all', 'assigned'] as const;
export type LeadsScope = (typeof LEADS_SCOPES)[number];

export const TEAM_MIGRATION_MESSAGE =
  'Team accounts are not set up yet: run supabase/migrations/20261118b_team_access_security.sql in the Supabase SQL editor.';

const INVITE_DAYS = 7;

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  leads_scope: LeadsScope;
  active: boolean;
  session_version: number;
  last_login_at: string | null;
  created_at: string;
  created_by: string | null;
  /** True while the person has not set a password yet. */
  invite_pending: boolean;
  invite_expires_at: string | null;
}

interface Row extends Omit<AdminUser, 'invite_pending'> {
  password_hash: string | null;
  invite_token_hash: string | null;
}

const COLUMNS =
  'id, email, name, role, leads_scope, active, session_version, last_login_at, created_at, created_by, password_hash, invite_token_hash, invite_expires_at';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function teamError(err: unknown): CmsStoreError {
  const e = (err ?? {}) as { code?: string; message?: string };
  if (e.code === 'PGRST205' || e.code === '42P01' || /admin_users/.test(e.message ?? '')) {
    return new CmsStoreError('table_missing', 503, TEAM_MIGRATION_MESSAGE);
  }
  if (e.code === '23505') return new CmsStoreError('conflict', 409, 'Someone with that email is already on the team.');
  return toStoreError(err);
}

function toPublic(r: Row): AdminUser {
  const { password_hash, invite_token_hash, ...rest } = r;
  void invite_token_hash;
  return { ...rest, invite_pending: !password_hash };
}

function newInvite(): { token: string; hash: string; expires: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: sha256(token), expires: new Date(Date.now() + INVITE_DAYS * 86400000).toISOString() };
}

// ---------------------------------------------------------------- lookups used by auth

/** True when at least one active owner account exists (then the shared env passwords stop working). */
export async function hasActiveOwner(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const { count, error } = await supabaseAdmin
    .from('admin_users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'owner')
    .eq('active', true)
    .not('password_hash', 'is', null);
  if (error) {
    if (teamError(error).code === 'table_missing') return false;
    throw teamError(error);
  }
  return (count ?? 0) > 0;
}

export async function findUserById(id: string): Promise<AdminUser | null> {
  const { data, error } = await supabaseAdmin.from('admin_users').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw teamError(error);
  return data ? toPublic(data as Row) : null;
}

/** Email + password check. Always does the full hash work so timing doesn't reveal which emails exist. */
export async function authenticate(email: string, password: string): Promise<AdminUser | null> {
  const { data, error } = await supabaseAdmin.from('admin_users').select(COLUMNS).ilike('email', email.trim()).maybeSingle();
  if (error) throw teamError(error);
  const row = data as Row | null;
  const ok = await verifyPassword(password, row?.password_hash);
  if (!ok || !row || !row.active) return null;
  await supabaseAdmin.from('admin_users').update({ last_login_at: new Date().toISOString() }).eq('id', row.id);
  return toPublic(row);
}

// ---------------------------------------------------------------- invites

export async function inviteInfo(token: string): Promise<{ email: string; name: string } | null> {
  if (!token || token.length < 20) return null;
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('email, name, invite_expires_at, active')
    .eq('invite_token_hash', sha256(token))
    .maybeSingle();
  if (error) throw teamError(error);
  if (!data || !data.active || !data.invite_expires_at || Date.parse(data.invite_expires_at) < Date.now()) return null;
  return { email: data.email, name: data.name };
}

/** Sets the password from an invite link. The link stops working afterwards, and older sessions end. */
export async function acceptInvite(token: string, password: string): Promise<AdminUser> {
  assertReady();
  const problem = passwordProblem(password);
  if (problem) throw new CmsStoreError('validation', 422, problem);
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select(COLUMNS)
    .eq('invite_token_hash', sha256(token))
    .maybeSingle();
  if (error) throw teamError(error);
  const row = data as Row | null;
  if (!row || !row.active || !row.invite_expires_at || Date.parse(row.invite_expires_at) < Date.now()) {
    throw new CmsStoreError('not_found', 404, 'This invite link is invalid or has expired. Ask the owner for a new one.');
  }
  const { data: updated, error: upErr } = await supabaseAdmin
    .from('admin_users')
    .update({
      password_hash: await hashPassword(password),
      invite_token_hash: null,
      invite_expires_at: null,
      session_version: row.session_version + 1,
      last_login_at: new Date().toISOString(),
    })
    .eq('id', row.id)
    .eq('invite_token_hash', sha256(token))
    .select(COLUMNS)
    .maybeSingle();
  if (upErr) throw teamError(upErr);
  if (!updated) throw new CmsStoreError('conflict', 409, 'This invite link was already used.');
  return toPublic(updated as Row);
}

// ---------------------------------------------------------------- owner: team management

export async function listUsers(): Promise<AdminUser[]> {
  assertReady();
  const { data, error } = await supabaseAdmin.from('admin_users').select(COLUMNS).order('created_at', { ascending: true });
  if (error) throw teamError(error);
  return ((data ?? []) as Row[]).map(toPublic);
}

export interface NewUser {
  email: unknown;
  name: unknown;
  role: unknown;
  leads_scope?: unknown;
}

function validRole(v: unknown): Role {
  if (typeof v !== 'string' || !(ROLES as string[]).includes(v)) throw new CmsStoreError('validation', 422, 'Pick a role.');
  return v as Role;
}

function validScope(v: unknown): LeadsScope {
  return v === 'assigned' ? 'assigned' : 'all';
}

/** Creates the account and returns a one-time invite token (shown once, never stored in plain text). */
export async function createUser(input: NewUser, createdBy: string): Promise<{ user: AdminUser; token: string }> {
  assertReady();
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!EMAIL_RE.test(email) || email.length > 200) throw new CmsStoreError('validation', 422, 'Enter a valid email.');
  if (!name || name.length > 80) throw new CmsStoreError('validation', 422, 'Enter a name (this is also the caller name on leads).');
  const invite = newInvite();
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .insert({
      email,
      name,
      role: validRole(input.role),
      leads_scope: validScope(input.leads_scope),
      invite_token_hash: invite.hash,
      invite_expires_at: invite.expires,
      created_by: createdBy,
    })
    .select(COLUMNS)
    .single();
  if (error) throw teamError(error);
  return { user: toPublic(data as Row), token: invite.token };
}

export interface UserPatch {
  name?: unknown;
  role?: unknown;
  leads_scope?: unknown;
  active?: unknown;
}

async function activeOwnerCount(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('admin_users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'owner')
    .eq('active', true);
  if (error) throw teamError(error);
  return count ?? 0;
}

export async function updateUser(id: string, patch: UserPatch, actorId: string | null): Promise<AdminUser> {
  assertReady();
  const current = await findUserById(id);
  if (!current) throw new CmsStoreError('not_found', 404, 'Team member not found');
  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    const name = typeof patch.name === 'string' ? patch.name.trim() : '';
    if (!name || name.length > 80) throw new CmsStoreError('validation', 422, 'Enter a name.');
    update.name = name;
  }
  if (patch.role !== undefined) update.role = validRole(patch.role);
  if (patch.leads_scope !== undefined) update.leads_scope = validScope(patch.leads_scope);
  if (patch.active !== undefined) update.active = patch.active === true;

  const losesOwner =
    current.role === 'owner' && current.active && ((update.role !== undefined && update.role !== 'owner') || update.active === false);
  if (losesOwner && (await activeOwnerCount()) <= 1) {
    throw new CmsStoreError('validation', 422, 'Keep at least one active owner.');
  }
  if (id === actorId && (update.active === false || (update.role && update.role !== current.role))) {
    throw new CmsStoreError('validation', 422, 'You cannot change your own role or deactivate yourself.');
  }
  // Any permission change ends the person's current sessions.
  if (update.role !== undefined || update.active !== undefined || update.leads_scope !== undefined) {
    update.session_version = current.session_version + 1;
  }
  if (Object.keys(update).length === 0) return current;
  const { data, error } = await supabaseAdmin.from('admin_users').update(update).eq('id', id).select(COLUMNS).single();
  if (error) throw teamError(error);
  return toPublic(data as Row);
}

/** New invite link (also used as "reset password"): the old password stops working, sessions end. */
export async function reissueInvite(id: string): Promise<{ user: AdminUser; token: string }> {
  assertReady();
  const current = await findUserById(id);
  if (!current) throw new CmsStoreError('not_found', 404, 'Team member not found');
  const invite = newInvite();
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .update({
      password_hash: null,
      invite_token_hash: invite.hash,
      invite_expires_at: invite.expires,
      session_version: current.session_version + 1,
    })
    .eq('id', id)
    .select(COLUMNS)
    .single();
  if (error) throw teamError(error);
  return { user: toPublic(data as Row), token: invite.token };
}

export async function signOutEverywhere(id: string): Promise<void> {
  assertReady();
  const current = await findUserById(id);
  if (!current) throw new CmsStoreError('not_found', 404, 'Team member not found');
  const { error } = await supabaseAdmin.from('admin_users').update({ session_version: current.session_version + 1 }).eq('id', id);
  if (error) throw teamError(error);
}

export async function deleteUser(id: string, actorId: string | null): Promise<void> {
  assertReady();
  if (id === actorId) throw new CmsStoreError('validation', 422, 'You cannot remove yourself.');
  const current = await findUserById(id);
  if (!current) return;
  if (current.role === 'owner' && current.active && (await activeOwnerCount()) <= 1) {
    throw new CmsStoreError('validation', 422, 'Keep at least one active owner.');
  }
  const { error } = await supabaseAdmin.from('admin_users').delete().eq('id', id);
  if (error) throw teamError(error);
}
