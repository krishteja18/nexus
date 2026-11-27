import { UserMember, TodoItem, Routine, RoutineLog, CustomTopicList } from '../types';
import { getTodayStr } from '../utils/dateUtils';

export function getInitialSeedData(): {
  members: UserMember[];
  todos: TodoItem[];
  routines: Routine[];
  routineLogs: RoutineLog[];
  topicLists: CustomTopicList[];
} {
  const todayStr = getTodayStr();

  const members: UserMember[] = [
    {
      id: 'user-pavan',
      name: 'Pavan',
      role: 'Personal Workspace',
      avatarColor: 'bg-gradient-to-tr from-emerald-500 to-teal-600',
      createdAt: todayStr
    }
  ];

  return {
    members,
    todos: [],
    routines: [],
    routineLogs: [],
    topicLists: []
  };
}
