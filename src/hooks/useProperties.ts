import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Property, PropertyType, TransactionType } from '@/types/property';
import { useTenant } from './useTenant';

export function useProperties(filters?: {
  search?: string;
  propertyType?: string;
  transactionType?: string;
  neighborhood?: string;
}) {
  const { tenant } = useTenant();

  return useQuery({
    queryKey: ['properties', filters, tenant?.id],
    queryFn: async () => {
      if (!tenant) return [];

      let query = supabase
        .from('properties')
        .select('*')
        .eq('tenant_id', tenant.id)
        .eq('active', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,neighborhood.ilike.%${filters.search}%,address.ilike.%${filters.search}%,city.ilike.%${filters.search}%`);
      }

      if (filters?.propertyType) {
        query = query.eq('property_type', filters.propertyType as PropertyType);
      }

      if (filters?.transactionType) {
        query = query.eq('transaction_type', filters.transactionType as TransactionType);
      }

      if (filters?.neighborhood) {
        query = query.ilike('neighborhood', `%${filters.neighborhood}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Property[];
    },
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data as Property | null;
    },
    enabled: !!id,
  });
}

export function useFeaturedProperties() {
  const { tenant } = useTenant();

  return useQuery({
    queryKey: ['properties', 'featured', tenant?.id],
    queryFn: async () => {
      if (!tenant) return [];

      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('tenant_id', tenant.id)
        .eq('active', true)
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) throw error;
      return data as Property[];
    },
  });
}

export function useAdminProperties() {
  const { tenant } = useTenant();

  return useQuery({
    queryKey: ['properties', 'admin', tenant?.id],
    queryFn: async () => {
      if (!tenant) return [];

      const { data, error } = await supabase
        .from('properties')
        .select('*, property_mortgage_settings(use_custom_settings)')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as any[];
    },
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  const { tenant } = useTenant();

  return useMutation({
    mutationFn: async (property: Omit<Property, 'id' | 'created_at' | 'updated_at'>) => {
      if (!tenant) throw new Error("Tenant não carregado");

      const { data, error } = await supabase
        .from('properties')
        .insert({ ...property, tenant_id: tenant.id })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...property }: Partial<Property> & { id: string }) => {
      const { data, error } = await supabase
        .from('properties')
        .update(property)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}
