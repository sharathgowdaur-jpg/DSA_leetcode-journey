class Solution:
    def frequencySort(self, nums: list[int]) -> list[int]:
        count = Counter(nums)

        nums.sort(key = lambda x : (count[x],-x))

        return nums