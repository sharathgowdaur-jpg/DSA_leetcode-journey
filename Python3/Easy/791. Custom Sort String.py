class Solution:
    def customSortString(self, order: str, s: str) -> str:
        count = 0
        string = ""
        j = 0
        while j != len(order):
            for i in s:
                if i == order[count]:
                    string += i
                    s = s.replace(i, "")
            count += 1
            j += 1

        return string + s