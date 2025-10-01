import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database.types';

type Hearing = Database['public']['Tables']['hearings']['Row'];
type Matter = Database['public']['Tables']['matters']['Row'];

export interface HearingWithMatter extends Hearing {
  matters: Matter;
}

export const useTodaysHearings = () => {
  return useQuery({
    queryKey: ['today-hearings'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('hearings')
        .select(`
          *,
          matters (*)
        `)
        .eq('hearing_date', today)
        .in('status', ['urgent', 'scheduled'])
        .order('hearing_time', { ascending: true });

      if (error) throw error;
      return data as HearingWithMatter[];
    },
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
};

export const useUpcomingHearings = (days = 7) => {
  return useQuery({
    queryKey: ['upcoming-hearings', days],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);
      const futureDateStr = futureDate.toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('hearings')
        .select(`
          *,
          matters (*)
        `)
        .gte('hearing_date', today)
        .lte('hearing_date', futureDateStr)
        .in('status', ['urgent', 'scheduled'])
        .order('hearing_date', { ascending: true })
        .order('hearing_time', { ascending: true });

      if (error) throw error;
      return data as HearingWithMatter[];
    },
  });
};

export const useHearingsByMatter = (matterId: string) => {
  return useQuery({
    queryKey: ['hearings', matterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hearings')
        .select(`
          *,
          matters (*)
        `)
        .eq('matter_id', matterId)
        .order('hearing_date', { ascending: false });

      if (error) throw error;
      return data as HearingWithMatter[];
    },
    enabled: !!matterId,
  });
};
