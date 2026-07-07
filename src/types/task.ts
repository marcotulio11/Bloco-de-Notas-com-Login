export interface Task {
  id: number;
  title: string | null;
  completed: boolean;
  user_id: string;
  created_at: string;
}
