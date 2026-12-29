class Solution:
    def mergeKLists(self, lists: list[ListNode | None]) -> ListNode | None:
        arr = []

        for i in range(len(lists)):
            current = lists[i]

            while current:
                arr.append(current.val)
                current = current.next

        arr.sort()

        if not arr:
            return None

        head = ListNode(arr[0])
        current = head

        for i in range(1, len(arr)):
            current.next = ListNode(arr[i])
            current = current.next

        return head