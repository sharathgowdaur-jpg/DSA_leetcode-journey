# SOLUTION -- 1
class Solution:
    def maximizeExpressionOfThree(self, nums: List[int]) -> int:
        nums.sort()
        return nums[-1] + nums[-2] - nums[0]



#SOLUTION -- 2
class Solution:
    def maximizeExpressionOfThree(self, nums: List[int]) -> int:
        First_Greater = float('-inf')
        Second_Greater = float('-inf')
        First_Small = float('inf')
        for num in nums:
            if num > First_Greater:
                Second_Greater = First_Greater
                First_Greater = num
            elif num > Second_Greater:
                Second_Greater = num
            if num < First_Small:
                First_Small = num
        return First_Greater + Second_Greater - First_Small