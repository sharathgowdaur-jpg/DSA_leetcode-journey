class Solution:
    def largestPerimeter(self, nums: list[int]) -> int:
        nums.sort()
        n = len(nums)
        while nums[n-1] >= nums[n - 2] + nums[n - 3]:
            if n - 3 == 0:
                return 0
            n -= 1
        return nums[n - 1] + nums[n - 2] + nums[n - 3]