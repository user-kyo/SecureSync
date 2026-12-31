def insertion_sort(data, key=lambda x: x, case_insensitive=True):
    for i in range(1, len(data)):
        current = data[i]
        current_key = key(current).lower() if case_insensitive and isinstance(key(current), str) else key(current)
        j = i - 1
        while j >= 0:
            compare_key = key(data[j]).lower() if case_insensitive and isinstance(key(data[j]), str) else key(data[j])
            if current_key < compare_key:
                data[j + 1] = data[j]
                j -= 1
            else:
                break
        data[j + 1] = current
    return data