class Solution:
    def kthDistinct(self, arr: list[str], k: int) -> str:
        hashmap = {}
        for ar in arr:
            if ar in hashmap:
                hashmap[ar] += 1
            else:
                hashmap[ar] = 1
        distinct = 0
        for i in arr:
            if hashmap[i] == 1:
                distinct += 1
                if distinct == k:
                    return i
        return ""