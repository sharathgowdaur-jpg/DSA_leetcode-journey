class Solution:
    def minDeletion(self, s: str, k: int) -> int:
        counts = {}
        for i in s:
            if i in counts:
                counts[i] += 1
            else:
                counts[i] = 1
        delete = abs(len(set(s)) - k)
        result = result = dict(sorted(counts.items(), key=lambda x: x[1]))
        values = list(result.values())
        ans = 0
        if k >= len(set(s)):
            return 0
        for j in range(delete):
            ans += values[j]
        return ans