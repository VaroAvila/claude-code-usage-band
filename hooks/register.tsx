import type { Register, SessionRateLimit } from 'claude-code'

const MINUTE = 60_000

/** "4d 5h", "2h 14m" or "9m". */
const duration = (ms: number): string => {
  const minutes = Math.max(1, Math.ceil(ms / MINUTE))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  return `${minutes}m`
}

/** A window past its reset has nothing used until the next response says so. */
const reading = (limit: SessionRateLimit | undefined, now: number) => {
  if (!limit) return undefined
  const left = limit.resetsAt ? Date.parse(limit.resetsAt) - now : NaN
  if (left <= 0) return { percent: 0, reset: undefined }
  return {
    percent: Math.round(limit.percentUsed),
    reset: Number.isFinite(left) ? duration(left) : undefined,
  }
}

export const register: Register = on => {
  on('session.start', ($, e, next) => {
    // Keeps the countdowns moving while nothing else happens.
    $.clock.every(MINUTE, () => $.ui.invalidate('ui.render'))
    return next(e)
  })

  on('session.measure', ($, e, next) => {
    $.ui.invalidate('ui.render')
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const { context, rateLimits } = await $.session.usage()
    const now = await $.clock.now()
    const session = reading(rateLimits.find(l => l.kind === 'five_hour'), now)
    const week = reading(rateLimits.find(l => l.kind === 'seven_day'), now)

    // Each figure has its own color; its percentage turns red from 90%.
    // Session and week are the main ones: bold throughout, the context dimmed.
    const item = (
      label: string,
      color: 'claude' | 'suggestion' | 'success',
      percent: number | undefined,
      details: (string | undefined)[],
      isMain: boolean,
    ) => (
      <Text color={color} bold={isMain} dimColor={!isMain} wrap="truncate">
        {label}{' '}
        <Text bold={isMain} color={(percent ?? 0) >= 90 ? 'error' : color}>
          {percent === undefined ? '—' : `${percent}%`}
        </Text>
        {details.filter(Boolean).map(detail => ` · ${detail}`).join('')}
      </Text>
    )
    const isTerminal = e.surface === 'terminal'
    const height = isTerminal ? 1 : 0.3
    const used = Math.min(100, Math.max(0, session?.percent ?? 0))

    return (
      <Box
        flexDirection="row"
        flexWrap="nowrap"
        alignItems="center"
        justifyContent="space-between"
        columnGap={2}
        width="100%"
        overflow="hidden"
      >
        {item('Context', 'suggestion', context.percent, [], false)}
        <Box flexDirection="row" flexWrap="nowrap" alignItems="center" columnGap={1}>
          {item('Session', 'claude', session?.percent, [session?.reset], true)}
          <Box
            width={16}
            height={height}
            flexShrink={0}
            backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
          >
            {used > 0 ? (
              <Box
                width={`${used}%`}
                height={height}
                backgroundColor={used >= 90 ? 'error' : 'claude'}
              />
            ) : null}
          </Box>
        </Box>
        {item('Week', 'success', week?.percent, [week?.reset], true)}
      </Box>
    )
  })
}
