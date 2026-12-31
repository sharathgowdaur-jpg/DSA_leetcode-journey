class Solution:
    def findCenter(self, edges: list[list[int]]) -> int:
        hashset = set()
        for edge in edges:
            for i in edge:
                if i in hashset:
                    return i
                else:
                    hashset.add(i)