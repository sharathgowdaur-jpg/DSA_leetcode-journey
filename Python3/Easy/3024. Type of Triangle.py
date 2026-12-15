class Solution:
    def triangleType(self, nums: List[int]) -> str:
        a,b,c = nums
        if a + b <= c or b + c <= a or a + c <= b:
            return "none"
        elif a == b == c:
            return "equilateral"
        elif a != b and b != c and a != c:
            return "scalene"
        else:
            return "isosceles"