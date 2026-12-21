import { screen } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { render } from './render'

import ma from '../../src'

type DayStatus = 'completed' | 'partlyCompleted' | 'skipped' | 'partlySkipped' | 'pending' | 'none'

interface WorkoutProps {
  workouts: unknown[]
  allResolved: boolean
  hasCompleted: boolean
  hasSkipped: boolean
  label: string
  $status?: DayStatus
}

const deriveDayStatus = ({ workouts, allResolved, hasCompleted, hasSkipped }: WorkoutProps): DayStatus => {
  if (workouts.length === 0) return 'none'
  if (allResolved) {
    if (hasCompleted && !hasSkipped) return 'completed'
    if (hasSkipped && !hasCompleted) return 'skipped'
    if (hasCompleted && hasSkipped) return 'partlyCompleted'
  } else {
    if (hasCompleted) return 'partlyCompleted'
    if (hasSkipped) return 'partlySkipped'
  }
  return 'pending'
}

describe('logic handler support (solid)', () => {
  it('allows colocating derived status logic inside a marmo component', () => {
    const StyledDay = ma.div.logic<WorkoutProps>((props) => {
      const status = deriveDayStatus(props)

      return {
        $status: status,
        'data-status': status,
        __maOmit: ['allResolved', 'hasCompleted', 'hasSkipped', 'workouts'],
      }
    })<WorkoutProps>`
      ${(p) => (p.$status === 'completed' ? 'text-green-600' : 'text-gray-600')}
      ${(p) => (p.$status === 'skipped' ? 'opacity-40' : 'opacity-100')}
    `

    render(() => (
      <StyledDay data-testid="day" workouts={[{ id: 1 }]} allResolved hasCompleted hasSkipped={false} label="Monday">
        Monday
      </StyledDay>
    ))

    const day = screen.getByTestId('day')
    expect(day).toHaveAttribute('data-status', 'completed')
    expect(day).toHaveClass('text-green-600 opacity-100')
  })

  it('feeds derived props into variants automatically', () => {
    const WorkoutDayWithVariants = ma.div
      .logic<WorkoutProps>((props) => {
        const status = deriveDayStatus(props)
        return {
          $status: status,
          __maOmit: ['allResolved', 'hasCompleted', 'hasSkipped', 'workouts'],
        }
      })
      .variants<WorkoutProps, { $status: DayStatus }>({
        base: 'rounded border p-2',
        variants: {
          $status: {
            completed: 'border-green-400 bg-green-50',
            skipped: 'border-red-400 bg-red-50',
            pending: 'border-gray-300 bg-gray-50',
            none: 'border-gray-200 bg-white',
          },
        },
        defaultVariants: {
          $status: 'none',
        },
      })

    render(() => (
      <WorkoutDayWithVariants
        data-testid="day"
        workouts={[{ id: 1 }]}
        allResolved
        hasCompleted
        hasSkipped={false}
        label="Monday"
      >
        Monday
      </WorkoutDayWithVariants>
    ))

    const day = screen.getByTestId('day')
    expect(day).toHaveClass('border-green-400 bg-green-50')
  })

  it('recomputes ordered logic overrides and omissions through extension and transformation', () => {
    interface Props {
      $active: boolean
      $size?: 'small' | 'large'
      title: string
      'data-detail': string
    }

    const baseLogic = vi.fn(({ $active }: Props) => ({
      $size: $active ? ('large' as const) : undefined,
      __maOmit: $active ? ['data-detail'] : [],
    }))
    const Base = ma.div.logic<Props>(baseLogic)<Props>`
      ${({ $size, style }) => style({ padding: $size === 'large' ? 12 : 4 })}
      ${({ $size }) => ($size === 'large' ? 'font-bold' : 'font-normal')}
    `
    const Extended = ma.extend(Base)
      .logic<Props>(({ $size }) => ({ title: $size === 'large' ? 'Large' : undefined }))
      .variants<Props, { $size: 'small' | 'large' }>({
        variants: { $size: { small: 'text-sm', large: 'text-lg' } },
        defaultVariants: { $size: 'small' },
      })
    const Transformed = ma.transform(Extended).section`rounded`
    let update!: (active: boolean) => void
    const { container } = render(() => {
      const [active, setActive] = createSignal(false)
      update = setActive
      return (
        <Transformed
          $active={active()}
          $size={undefined}
          title="Original"
          data-detail="forwarded"
          style={{ padding: active() ? undefined : '6px' }}
        />
      )
    })
    const node = container.firstChild
    expect(node).toHaveClass('font-normal text-sm rounded')
    expect(node).toHaveAttribute('title', 'Original')
    expect(node).toHaveAttribute('data-detail', 'forwarded')
    expect(node).toHaveStyle('padding: 6px')
    expect(baseLogic).toHaveBeenCalledTimes(1)

    flush(() => update(true))

    expect(container.firstChild).toBe(node)
    expect(node).toHaveClass('font-bold text-lg rounded')
    expect(node).toHaveAttribute('title', 'Large')
    expect(node).not.toHaveAttribute('data-detail')
    expect(node).not.toHaveAttribute('$size')
    expect(node).toHaveStyle('padding: 12px')
    expect(baseLogic).toHaveBeenCalledTimes(2)

    flush(() => update(false))

    expect(node).toHaveAttribute('data-detail', 'forwarded')
    expect(node).toHaveAttribute('title', 'Original')
    expect(node).toHaveClass('font-normal text-sm rounded')
    expect(node).toHaveStyle('padding: 6px')
  })

  it('keeps a previous override when a later handler returns undefined', () => {
    const StyledDiv = ma.div
      .logic<{ $size?: 'small' | 'large' }>(() => ({ $size: 'large' }))
      .logic<{ $size?: 'small' | 'large' }>(() => ({ $size: undefined }))
      .variants<object, { $size: 'small' | 'large' }>({
        variants: { $size: { small: 'text-sm', large: 'text-lg' } },
        defaultVariants: { $size: 'small' },
      })
    const { container } = render(() => <StyledDiv $size={undefined} />)

    expect(container.firstChild).toHaveClass('text-lg', { exact: true })
  })
})
