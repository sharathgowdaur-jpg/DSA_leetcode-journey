class Solution:
    def minimumAverage(self, nums: List[int]) -> float:
        nums.sort()
        i = 0
        j = len(nums) - 1
        ans = []
        while i < j:
            res = (nums[i] + nums[j]) / 2
            ans.append(res)
            i += 1
            j -= 1
        return min(ans)