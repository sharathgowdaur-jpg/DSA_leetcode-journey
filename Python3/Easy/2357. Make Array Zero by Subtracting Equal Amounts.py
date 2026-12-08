class Solution:
    def minimumOperations(self, nums: list[int]) -> int:
        lenset = set()
        for i in nums:
            if i != 0:
                lenset.add(i)
        return len(lenset)
