import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../lib/api";

const useLogout = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      // Drop every cached response (friends, chat token, ...) so the next user
      // on this browser never sees the previous user's data.
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "authUser" });
      queryClient.setQueryData(["authUser"], null);
    },
  });

  return { logoutMutation: mutate, isPending };
};

export default useLogout;
