class Solution:
    def deleteGreatestValue(self, grid: list[list[int]]) -> int:
        n = len(grid)
        m = len(grid[0])

        for i in range(n):
            grid[i].sort()
        total = 0
        for i in range(m):
            for j in range(n):
                grid[0][i] = max(grid[0][i],grid[j][i])
            total += grid[0][i]
        return total