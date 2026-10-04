import { nextTick } from "vue";
import { usePerfTestTasks } from "./usePerfTestTasks";

beforeEach(() => {
    localStorage.clear()
})

it('checks the original state of localStorage perfTest key', () => {
    const perfTest = usePerfTestTasks()

    expect(localStorage.getItem('taskflow-perf-test-active')).toBe('false')
    expect(perfTest.perfTestTasks.value).toBe(null)
})

it('checks the state of localStorage key and tasks value after runPerfTest', async () => {
    const perfTest = usePerfTestTasks()
    perfTest.runPerfTest()
    await nextTick()

    expect(perfTest.perfTestTasks.value?.length).toBe(10000)
    expect(localStorage.getItem('taskflow-perf-test-active')).toBe('true')
})

it('checks the toggle action on localStorage key and tasks value', () => {
    const perfTest = usePerfTestTasks()
    perfTest.runPerfTest()
    perfTest.runPerfTest()

    expect(perfTest.perfTestTasks.value).toBeNull()
    expect(localStorage.getItem('taskflow-perf-test-active')).toBe('false')
})

it('checks the tasks value if key exists', () => {
    localStorage.setItem('taskflow-perf-test-active', 'true')

    const perftest = usePerfTestTasks()

    expect(perftest.perfTestTasks.value?.length).toBe(10000)
})