#SOLUTION - 1
class Solution:
    def subArrayRanges(self, nums: list[int]) -> int:
        ans = 0
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                high = max(nums[i:j+1])
                low = min(nums[i:j+1])
                ans += high - low
        return ans


#SOLUTION - 2
class Solution:
    def subArrayRanges(self, nums: list[int]) -> int:
        n = len(nums)
        diff = 0

        for i in range(n):
            maxi = nums[i]
            mini = nums[i]

            for j in range(i, n):
                maxi = max(maxi, nums[j])
                mini = min(mini, nums[j])

                diff += maxi - mini

        return diff