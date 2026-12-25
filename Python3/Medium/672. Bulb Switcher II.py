
class Solution:
    def flipLights(self, n: int, p: int) -> int:
        if p == 0:
            return 1

        if n == 1:
            return 2

        if n == 2:
            return 3 if p == 1 else 4

        if p == 1:
            return 4

        return 7 if p == 2 else 8
