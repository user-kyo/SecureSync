class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False
        self.data = []

class TrieSearch:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word, data):
        node = self.root
        for char in word.lower():
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
            node.data.append(data)
        node.is_end = True

    def build(self, accounts):
        self.root = TrieNode()
        for acc in accounts:
            self.insert(acc["account_name"], acc)

    def search(self, accounts, prefix):
        self.build(accounts)
        node = self.root
        for char in prefix.lower():
            if char not in node.children:
                return []
            node = node.children[char]
        return node.data