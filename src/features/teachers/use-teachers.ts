import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { teacherService } from '@/services'
import type { CreateTeacherRequest, ListTeachersParams, UpdateTeacherRequest } from '@/types'

/** Paged teacher list. Keeps the previous page on screen while the next one loads. */
export function useTeachers(params: ListTeachersParams) {
  return useQuery({
    queryKey: QUERY_KEYS.TEACHER_LIST(params),
    queryFn: () => teacherService.list(params),
    placeholderData: keepPreviousData,
  })
}

/** Create, update and delete; each refreshes every cached teacher list on success. */
export function useTeacherMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEACHERS })

  const create = useMutation({
    mutationFn: (body: CreateTeacherRequest) => teacherService.create(body),
    onSuccess: refresh,
  })
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateTeacherRequest }) => teacherService.update(id, body),
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: (id: string) => teacherService.remove(id),
    onSuccess: refresh,
  })
  return { create, update, remove }
}
