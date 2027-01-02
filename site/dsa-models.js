// Each trace stores a snapshot at the matching line in the supplied Python template.
const examples = {
  hash: [[3, 2, 4], 6],
  two: [[1, 2, 4, 6, 9], 8],
  window: ['abba'],
  stack: [[73, 74, 71, 72, 76]],
  binary: [[1, 3, 3, 6, 9], 3],
  heap: [[4, 1, 7, 3, 6], 2],
  list: [[1, 2, 3], 2],
  tree: [{v: 1, left: {v: 2, left: {v: 4}, right: {v: 5}}, right: {v: 3}}, 4, 5],
  bfs: [[[0, 1, 0], [0, 0, 0], [1, 1, 0]], [0, 0], [2, 2]],
  dfs: [[['1', '1', '0'], ['0', '1', '0'], ['1', '0', '1']]],
  topo: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]],
  intervals: [[[5, 7], [1, 4], [2, 3], [6, 9]]],
  backtrack: [[1, 2, 3]],
  dp: [[1, 3, 4], 6]
}
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]

function trace(id) {
  const frames = []
  const step = (line, state, result) => {
    frames.push({line, state: structuredClone(state), result})
    return result
  }
  const result = algorithms[id](step, ...structuredClone(examples[id]))
  return {frames, result}
}

const algorithms = {
  hash(step, nums, target) {
    const seen = {}
    step(2, {nums, target, seen})
    for (const [i, x] of nums.entries()) {
      const state = {nums, target, i, x, seen}
      step(3, state)
      step(4, {...state, 'target − x': target - x})
      if (target - x in seen) return step(5, state, [seen[target - x], i])
      seen[x] = i
      step(6, state)
    }
    return step(7, {nums, seen}, [])
  },
  two(step, nums, target) {
    let left = 0, right = nums.length - 1
    const state = () => ({nums, target, left, right})
    step(2, state())
    while (left < right) {
      step(3, state())
      const total = nums[left] + nums[right]
      step(4, {...state(), total})
      step(5, {...state(), total})
      if (total === target) return step(6, state(), [left, right])
      step(7, {...state(), total})
      if (total < target) {
        left++
        step(8, state())
      } else {
        right--
        step(10, state())
      }
    }
    return step(11, state(), [])
  },
  window(step, s) {
    const window = new Set()
    let left = 0, best = 0, right = 0
    const state = () => ({s: [...s], left, right, window: [...window], best})
    step(2, state())
    step(3, state())
    for (const ch of s) {
      step(4, state())
      while (window.has(ch)) {
        step(5, state())
        window.delete(s[left])
        step(6, state())
        left++
        step(7, state())
      }
      window.add(ch)
      step(8, state())
      best = Math.max(best, right - left + 1)
      step(9, state())
      right++
    }
    return step(10, state(), best)
  },
  stack(step, temps) {
    const answer = temps.map(() => 0), stack = []
    step(2, {temps, answer})
    step(3, {temps, answer, stack})
    for (const [i, t] of temps.entries()) {
      const state = {temps, i, stack, answer}
      step(4, state)
      while (stack.length && temps[stack.at(-1)] < t) {
        step(5, state)
        const j = stack.pop()
        step(6, {...state, j})
        answer[j] = i - j
        step(7, {...state, j})
      }
      stack.push(i)
      step(8, state)
    }
    return step(9, {temps, answer}, answer)
  },
  binary(step, nums, target) {
    let left = 0, right = nums.length
    const state = () => ({nums, target, left, right})
    step(2, state())
    while (left < right) {
      step(3, state())
      const mid = Math.floor((left + right) / 2)
      step(4, {...state(), mid})
      step(5, {...state(), mid})
      if (nums[mid] >= target) {
        right = mid
        step(6, state())
      } else {
        left = mid + 1
        step(8, state())
      }
    }
    return step(9, state(), left)
  },
  heap(step, nums, k) {
    const heap = []
    step(4, {nums, k, heap})
    for (const [i, x] of nums.entries()) {
      const state = {nums, k, i, heap}
      step(5, state)
      heap.push(x)
      let child = heap.length - 1
      while (child > 0) {
        const parent = Math.floor((child - 1) / 2)
        if (heap[parent] <= heap[child]) break
        ;[heap[parent], heap[child]] = [heap[child], heap[parent]]
        child = parent
      }
      step(6, state)
      step(7, state)
      if (heap.length > k) {
        const last = heap.pop()
        heap[0] = last
        let parent = 0
        while (2 * parent + 1 < heap.length) {
          const left = 2 * parent + 1, right = left + 1
          const next = right < heap.length && heap[right] < heap[left] ? right : left
          if (heap[parent] <= heap[next]) break
          ;[heap[parent], heap[next]] = [heap[next], heap[parent]]
          parent = next
        }
        step(8, state)
      }
    }
    return step(9, {heap}, heap[0])
  },
  list(step, values, cycleStart) {
    const nodes = values.map(value => ({value, next: null}))
    nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? null })
    const links = () => nodes.map(n => n.value + ' → ' + (n.next?.value ?? '∅'))
    let prev = null, cur = nodes[0]
    const state = () => ({next: links(), prev: prev?.value, cur: cur?.value})
    step(2, state())
    while (cur) {
      step(3, state())
      const nxt = cur.next
      step(4, {...state(), nxt: nxt?.value})
      cur.next = prev
      step(5, state())
      prev = cur
      step(6, state())
      cur = nxt
      step(7, state())
    }
    const reversed = []
    for (let n = prev; n; n = n.next) reversed.push(n.value)
    step(8, state(), reversed)
    // Run the cycle template on a separate input.
    nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? nodes[cycleStart - 1] })
    let slow = nodes[0], fast = nodes[0]
    const cycle = () => ({next: links(), slow: slow?.value, fast: fast?.value})
    step(11, cycle())
    while (fast && fast.next) {
      step(12, cycle())
      slow = slow.next
      step(13, cycle())
      fast = fast.next.next
      step(14, cycle())
      step(15, cycle())
      if (slow === fast) return [reversed, step(16, cycle(), true)]
    }
    return [reversed, step(17, cycle(), false)]
  },
  tree(step, root, p, q) {
    const path = []
    function depth(node) {
      step(2, {path, node: node?.v})
      if (!node) return step(3, {path}, 0)
      path.push(node.v)
      const left = depth(node.left), right = depth(node.right)
      step(4, {path, left, right}, 1 + Math.max(left, right))
      path.pop()
      return 1 + Math.max(left, right)
    }
    function ancestor(node) {
      const state = {node: node?.v, p, q}
      step(7, state)
      if (!node || node.v === p || node.v === q) return step(8, state, node?.v ?? null)
      step(9, state)
      const left = ancestor(node.left)
      step(10, {...state, left})
      const right = ancestor(node.right)
      step(11, {...state, left, right})
      return left && right ? step(12, state, node.v) : step(13, state, left || right)
    }
    return [depth(root), ancestor(root)]
  },
  bfs(step, grid, start, goal) {
    const rows = grid.length, cols = grid[0].length
    const queue = [[...start, 0]], seen = new Set()
    const state = () => ({grid, goal, queue, seen: [...seen]})
    step(4, {grid, rows, cols})
    step(5, state())
    seen.add(start.join(','))
    step(6, state())
    while (queue.length) {
      step(7, state())
      const [r, c, steps] = queue.shift()
      const current = {r, c, steps}
      step(8, {...state(), ...current})
      step(9, {...state(), ...current})
      if (r === goal[0] && c === goal[1]) return step(10, {...state(), ...current}, steps)
      for (const [dr, dc] of directions) {
        const nr = r + dr, nc = c + dc
        const next = {...current, nr, nc}
        step(12, {...state(), ...next})
        if (grid[nr]?.[nc] === 0 && !seen.has([nr, nc].join(','))) {
          step(13, {...state(), ...next})
          seen.add([nr, nc].join(','))
          step(14, {...state(), ...next})
          queue.push([nr, nc, steps + 1])
          step(15, {...state(), ...next})
        }
      }
    }
    return step(16, state(), -1)
  },
  dfs(step, grid) {
    const rows = grid.length, cols = grid[0].length
    let count = 0
    step(2, {grid, rows, cols})
    function sink(r, c) {
      const state = {grid, r, c, count}
      step(5, state)
      if (grid[r]?.[c] !== '1') {
        step(6, state)
        return
      }
      grid[r][c] = '0'
      step(7, state)
      directions.forEach(([dr, dc], i) => {
        step(8 + i, state)
        sink(r + dr, c + dc)
      })
    }
    step(13, {grid, count})
    for (let r = 0; r < rows; r++) {
      step(14, {grid, r, count})
      for (let c = 0; c < cols; c++) {
        step(16, {grid, r, c, count})
        if (grid[r][c] === '1') {
          count++
          step(17, {grid, r, c, count})
          step(18, {grid, r, c, count})
          sink(r, c)
        }
      }
    }
    return step(19, {grid, count}, count)
  },
  topo(step, n, prerequisites) {
    const graph = Array.from({length: n}, () => []), indegree = Array(n).fill(0)
    step(4, {graph})
    step(5, {graph, indegree})
    for (const [course, before] of prerequisites) {
      const state = {graph, indegree, before, course}
      step(6, state)
      graph[before].push(course)
      step(7, state)
      indegree[course]++
      step(8, state)
    }
    const queue = indegree.flatMap((d, i) => d === 0 ? [i] : []), order = []
    step(9, {indegree, queue})
    step(10, {indegree, queue, order})
    while (queue.length) {
      step(11, {indegree, queue, order})
      const node = queue.shift()
      const state = {node, indegree, queue, order}
      step(12, state)
      order.push(node)
      step(13, state)
      for (const nxt of graph[node]) {
        step(14, {...state, nxt})
        indegree[nxt]--
        step(15, {...state, nxt})
        step(16, {...state, nxt})
        if (!indegree[nxt]) {
          queue.push(nxt)
          step(17, {...state, nxt})
        }
      }
    }
    return step(18, {order}, order.length === n ? order : [])
  },
  intervals(step, intervals) {
    const merged = []
    step(2, {intervals, merged})
    intervals.sort(([a, b], [c, d]) => a - c || b - d)
    for (const [start, end] of intervals) {
      const state = {intervals, start, end, merged}
      step(3, state)
      step(4, state)
      if (merged.length && start <= merged.at(-1)[1]) {
        merged.at(-1)[1] = Math.max(merged.at(-1)[1], end)
        step(5, state)
      } else {
        merged.push([start, end])
        step(7, state)
      }
    }
    return step(8, {intervals, merged}, merged)
  },
  backtrack(step, nums) {
    const result = [], path = []
    step(2, {nums, path, result})
    function explore(start) {
      result.push(path.slice())
      step(5, {nums, path, result})
      for (let i = start; i < nums.length; i++) {
        const state = {nums, i, path, result}
        step(6, state)
        path.push(nums[i])
        step(7, state)
        step(8, state)
        explore(i + 1)
        path.pop()
        step(9, state)
      }
    }
    step(11, {nums, path, result})
    explore(0)
    return step(12, {nums, result}, result)
  },
  dp(step, coins, amount) {
    const dp = [0, ...Array(amount).fill(Infinity)]
    step(2, {coins, dp})
    for (let a = 1; a <= amount; a++) {
      step(3, {coins, a, dp})
      for (const coin of coins) {
        const state = {coins, a, coin, dp}
        step(4, state)
        step(5, state)
        if (coin <= a) {
          dp[a] = Math.min(dp[a], dp[a - coin] + 1)
          step(6, state)
        }
      }
    }
    return step(7, {coins, dp}, dp[amount] === Infinity ? -1 : dp[amount])
  }
}
