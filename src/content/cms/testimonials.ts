import type { ContentDefinition } from '@/lib/cms/types';
import testimonialsJson from '@/data/testimonials.json';
import { text, area, image, num, list } from './p2a-helpers';

export interface TestimonialItem { id: number | string; name: string; role: string; message: string; avatarUrl: string; avatarAlt: string }
export interface TestimonialsContent { items: TestimonialItem[] }

// src/data/testimonials.json stays the default source; alt text defaults to the person's name.
export const testimonialsDefaults: TestimonialsContent = {
  items: (testimonialsJson as { id: number; name: string; role: string; message: string; avatarUrl: string }[]).map((t) => ({
    id: t.id, name: t.name, role: t.role, message: t.message, avatarUrl: t.avatarUrl, avatarAlt: t.name,
  })),
};

export const definition: ContentDefinition<TestimonialsContent> = {
  key: 'testimonials',
  title: 'Testimonials',
  group: 'Pages',
  previewPath: '/',
  sections: [
    {
      id: 'items', title: 'Student testimonials',
      description: 'Scrolling cards on the home page. Add, reorder or remove as needed.',
      fields: [list('items', 'Testimonials', [
        num('id', 'ID (unique number)'), text('name', 'Name'), text('role', 'Role / college'),
        area('message', 'Message'), image('avatarUrl', 'Photo'), text('avatarAlt', 'Photo alt text'),
      ], 'testimonial', 'name')],
    },
  ],
  defaults: testimonialsDefaults,
};
