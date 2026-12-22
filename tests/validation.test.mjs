import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function loadTs(relPath) {
    const filePath = path.resolve(root, relPath);
    const content = fs.readFileSync(filePath, 'utf8');
    const { outputText } = ts.transpileModule(content, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
    });
    const module = { exports: {} };
    new Function('module', 'exports', outputText)(module, module.exports);
    return module.exports;
}

const { validateIndianMobile } = loadTs('src/lib/validation.ts');
const { enquiryCourses, validateEnquiryCourse, formatEnquiryPayload } = loadTs('src/lib/enquiry-courses.ts');

test('IEM enquiry courses are a fixed allowlist and validate to canonical values', () => {
    assert.deepEqual(enquiryCourses, ['B.Tech', 'BBA', 'BCA', 'MCA', 'MBA', 'Medical', 'Others']);
    assert.equal(validateEnquiryCourse(' B.Tech '), 'B.Tech');
    assert.equal(validateEnquiryCourse('Pharmacy'), null);
    assert.equal(validateEnquiryCourse(undefined), null);
});

test('IEM enquiry payload includes the selected course and safely preserves exam context', () => {
    const payload = formatEnquiryPayload({
        course: 'MBA',
        exam: 'IEMCET\u0000',
        message: 'Interested in IEMCET counselling',
    });
    assert.equal(payload?.leadType, 'Exam Counselling');
    assert.match(payload?.message ?? '', /Course: MBA/);
    assert.match(payload?.message ?? '', /Exam: IEMCET/);
    assert.doesNotMatch(payload?.message ?? '', /\u0000/);
    assert.equal(formatEnquiryPayload({ course: 'invalid' }), null);
});

test('validateIndianMobile accepts valid 10-digit Indian mobile numbers', () => {
    const validSamples = [
        '9874878782',
        '9830124567',
        '+91 98748 78782',
        '+919874878782',
        '09830124567',
        '919830124567',
        '8240567812',
        '7003124589',
        '6290456123',
    ];

    for (const phone of validSamples) {
        const result = validateIndianMobile(phone);
        assert.equal(result.isValid, true, `Expected ${phone} to be valid`);
        assert.equal(result.cleanPhone?.length, 10);
    }
});

test('validateIndianMobile rejects dummy, repetitive, and invalid numbers', () => {
    const invalidSamples = [
        // Too short / format
        '',
        '   ',
        '123',
        '1111222',
        '98748',
        'abcdefghij',
        // Does not start with 6-9
        '1111222333',
        '2345678901',
        '5555555555',
        // All identical digits
        '9999999999',
        '8888888888',
        '7777777777',
        // Low digit diversity (< 4 distinct digits)
        '9888888888',
        '9898898988',
        '9811111111',
        // 5+ consecutive identical digits
        '9811111222',
        '9999912345',
        // Multi-block repeats (1111222 pattern)
        '9811112222',
        '9998887766',
        // 2-digit repeating pattern
        '9898989898',
        '9191919191',
        '7878787878',
        // 3-digit repeating pattern
        '9879879879',
        // 6+ consecutive ascending or descending digits
        '9876543210',
        '9876541234',
        '6789012345',
        // Known dummy sequences
        '9988776655',
        '9000000000',
        '8000000000',
        '7000000000',
    ];

    for (const phone of invalidSamples) {
        const result = validateIndianMobile(phone);
        assert.equal(result.isValid, false, `Expected ${phone} to be invalid: ${JSON.stringify(result)}`);
        assert.ok(result.error);
    }
});

