import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { userService } from '@/services'
import type { CreateUserRequest, ListUsersParams, UpdateUserRequest } from '@/types'

export function useUsers(params: ListUsersParams) {
  return useQuery({ queryKey: QUERY_KEYS.USER_LIST(params), queryFn: () => userService.list(params), placeholderData: keepPreviousData })
}

/** Users are also teachers: changes refresh the teacher lists and pickers too. */
export function useUserMutations() {
  const qc = useQueryClient()
  const onSuccess = () =>
    Promise.all([qc.invalidateQueries({ queryKey: QUERY_KEYS.USERS }), qc.invalidateQueries({ queryKey: QUERY_KEYS.TEACHERS })])
  return {
    create: useMutation({ mutationFn: (b: CreateUserRequest) => userService.create(b), onSuccess }),
    update: useMutation({ mutationFn: ({ id, body }: { id: string; body: UpdateUserRequest }) => userService.update(id, body), onSuccess }),
    remove: useMutation({ mutationFn: (id: string) => userService.delete(id), onSuccess }),
  }
}
