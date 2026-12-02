class Solution:
    def intersection(self, nums1: list[int], nums2: list[int]) -> list[int]:
        INTERSECTION = set(nums2)
        nums1_set = set()
        ans = []
        for num in nums1:
            if num in INTERSECTION and num not in nums1_set:
                ans.append(num)
                nums1_set.add(num)
        return ans