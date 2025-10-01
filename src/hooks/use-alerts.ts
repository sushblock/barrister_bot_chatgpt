import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database.types';

type Alert = Database['public']['Tables']['alerts']['Row'];

export const usePendingAlerts = () => {
  return useQuery({
    queryKey: ['pending-alerts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .eq('status', 'pending')
        .order('scheduled_for', { ascending: true });

      if (error) throw error;
      return data as Alert[];
    },
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });
};

export const useRecentAlerts = (limit = 10) => {
  return useQuery({
    queryKey: ['recent-alerts', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data as Alert[];
    },
  });
};
