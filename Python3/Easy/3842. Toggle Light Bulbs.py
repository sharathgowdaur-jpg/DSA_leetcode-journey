class Solution:
    def toggleLightBulbs(self, bulbs: list[int]) -> list[int]:
        counts = {}
        for bulb in bulbs:
            if bulb in counts:
                counts[bulb] += 1
            else:
                counts[bulb] = 1
        ans = []
        for key,value in counts.items():
            if value % 2 != 0:
                ans.append(key)
        return sorted(ans)
