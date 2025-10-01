import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database.types';

type Matter = Database['public']['Tables']['matters']['Row'];

export const useActiveMatters = () => {
  return useQuery({
    queryKey: ['active-matters'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matters')
        .select('*')
        .eq('status', 'active')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return data as Matter[];
    },
  });
};

export const useAllMatters = () => {
  return useQuery({
    queryKey: ['all-matters'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matters')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return data as Matter[];
    },
  });
};

export const useMatterById = (matterId: string) => {
  return useQuery({
    queryKey: ['matter', matterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matters')
        .select('*')
        .eq('id', matterId)
        .single();

      if (error) throw error;
      return data as Matter;
    },
    enabled: !!matterId,
  });
};
