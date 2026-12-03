class Solution:
    def isvalid(self,n,arr2,d):
        for ar2 in arr2:
            if abs(ar2 - n) <= d:
                return False
        return True
    def findTheDistanceValue(self, arr1: list[int], arr2: list[int], d: int) -> int:
        c = 0
        for arr in arr1:
            if self.isvalid(arr,arr2,d):
                c += 1
        return c