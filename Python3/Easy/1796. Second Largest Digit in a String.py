class Solution:
    def secondHighest(self, s: str) -> int:
        First_largest = -1
        Second_largest = -1
        for i in s:
            if i.isdigit():
                num = int(i)
                if num > First_largest:
                    Second_largest = First_largest
                    First_largest = num
                elif num >= Second_largest and num < First_largest:
                    Second_largest = num

        return Second_largest