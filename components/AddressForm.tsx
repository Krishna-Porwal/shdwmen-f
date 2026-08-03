'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  postalCode: z.string().min(3, 'Postal code must be at least 3 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
});

export type AddressFormData = z.infer<typeof addressSchema>;

interface AddressFormProps {
  onSubmit: (data: AddressFormData) => void;
  isLoading?: boolean;
}

export function AddressForm({ onSubmit, isLoading = false }: AddressFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="fullName"
        control={control}
        render={({ field }) => (
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              {...field}
              value={field.value ?? ''}
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              disabled={isLoading}
            />
            {errors.fullName && <span className="text-red-500 text-sm">{errors.fullName.message}</span>}
          </div>
        )}
      />

      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              {...field}
              value={field.value ?? ''}
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              disabled={isLoading}
            />
            {errors.email && <span className="text-red-500 text-sm">{errors.email.message}</span>}
          </div>
        )}
      />

      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <div>
            <label className="block text-sm font-medium mb-1">Phone (10 digits)</label>
            <input
              {...field}
              value={field.value ?? ''}
              type="tel"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              disabled={isLoading}
              placeholder="9876543210"
            />
            {errors.phone && <span className="text-red-500 text-sm">{errors.phone.message}</span>}
          </div>
        )}
      />

      <Controller
        name="address"
        control={control}
        render={({ field }) => (
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <textarea
              {...field}
              value={field.value ?? ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              rows={3}
              disabled={isLoading}
            />
            {errors.address && <span className="text-red-500 text-sm">{errors.address.message}</span>}
          </div>
        )}
      />

      <div className="grid grid-cols-3 gap-4">
        <Controller
          name="city"
          control={control}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <input
                {...field}
                value={field.value ?? ''}
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                disabled={isLoading}
              />
              {errors.city && <span className="text-red-500 text-sm">{errors.city.message}</span>}
            </div>
          )}
        />
        <Controller
          name="state"
          control={control}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium mb-1">State</label>
              <input
                {...field}
                value={field.value ?? ''}
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                disabled={isLoading}
              />
              {errors.state && <span className="text-red-500 text-sm">{errors.state.message}</span>}
            </div>
          )}
        />
        <Controller
          name="postalCode"
          control={control}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium mb-1">Postal Code</label>
              <input
                {...field}
                value={field.value ?? ''}
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                disabled={isLoading}
                placeholder="400001"
              />
              {errors.postalCode && <span className="text-red-500 text-sm">{errors.postalCode.message}</span>}
            </div>
          )}
        />
      </div>

      <Controller
        name="country"
        control={control}
        render={({ field }) => (
          <div>
            <label className="block text-sm font-medium mb-1">Country</label>
            <input
              {...field}
              value={field.value ?? ''}
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              disabled={isLoading}
            />
            {errors.country && <span className="text-red-500 text-sm">{errors.country.message}</span>}
          </div>
        )}
      />

      <button
        type="submit"
        className="w-full bg-black text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={isLoading}
      >
        Continue to Payment
      </button>
    </form>
  );
}
