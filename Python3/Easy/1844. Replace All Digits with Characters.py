class Solution:
    def replaceDigits(self, s: str) -> str:
        ans = ""
        val = 0
        for i in s:
            if i.isalpha():
                ans += i
                val = ord(i)
            else:
                ans += str(chr(val + int(i)))
        return ans