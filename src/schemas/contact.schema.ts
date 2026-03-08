import { z } from 'zod';
import { ContactGroup } from '../types/contact.types';

const AddressSchema = z.object({
  street:  z.string().min(1),
  city:    z.string().min(1),
  country: z.string().min(1),
  zip:     z.string().min(1),
});

export const CreateContactSchema = z.object({
  firstName: z.string().min(1, 'Prénom requis').max(50),
  lastName:  z.string().min(1, 'Nom requis').max(50),
  email:     z.string().email('Email invalide'),
  phone:     z.string()
    .regex(/^[+\\d\\s()-]{6,20}$/, 'Numéro invalide')
    .optional()
    .default(''),
  address:   AddressSchema.nullable().optional().default(null),
  group:     z.nativeEnum(ContactGroup).optional().default(ContactGroup.OTHER),
  tags:      z.array(z.string()).optional().default([]),
  favorite:  z.boolean().optional().default(false),
  avatar:    z.string().url().nullable().optional().default(null),
  notes:     z.string().max(500).optional().default(''),
});

export const UpdateContactSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName:  z.string().min(1).max(50).optional(),
  email:     z.string().email().optional(),
  phone:     z.string().regex(/^[+\\d\\s()-]{6,20}$/).optional(),
  address:   AddressSchema.nullable().optional(),
  group:     z.nativeEnum(ContactGroup).optional(),
  tags:      z.array(z.string()).optional(),
  favorite:  z.boolean().optional(),
  avatar:    z.string().url().nullable().optional(),
  notes:     z.string().max(500).optional(),
});

export const ContactQuerySchema = z.object({
  search:   z.string().optional(),
  group:    z.nativeEnum(ContactGroup).optional(),
  tag:      z.string().optional(),
  favorite: z.string().transform((v) => v === 'true').optional(),
  city:     z.string().optional(),
  page:     z.string().transform((v) => parseInt(v) || 1).optional(),
  limit:    z.string().transform((v) => parseInt(v) || 10).optional(),
  sortBy:   z.enum(['firstName', 'lastName', 'createdAt']).optional(),
  order:    z.enum(['asc', 'desc']).optional().default('asc'),
});