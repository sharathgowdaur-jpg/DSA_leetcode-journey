class Solution:
    def rearrangeArray(self, nums: list[int]) -> list[int]:
        ans = []
        while len(nums) != 0:
            numset = set()
            arr = []
            for i in nums[:]:
                if i not in numset:
                    numset.add(i)
                    arr.append(i)
                    nums.remove(i)
            arr.sort()
            ans = ans + arr
        return ans