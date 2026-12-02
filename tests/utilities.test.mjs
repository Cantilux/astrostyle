// Utilities layer and class namespaces per layer.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'
import { compileConfigured, compileError, compileFixture } from './helpers/sass.mjs'
import { declarationsOf, rules, topLevelAtRules } from './helpers/css.mjs'

const css = compileConfigured()

test('display utilities have mobile-first responsive variants', () => {
  const root = postcss.parse(css)
  let found = false
  root.walkAtRules('media', (media) => {
    if (media.params === '(min-width: 48em)') {
      media.walkRules('.ap-u-hidden\\@md', (rule) => {
        found = rule.nodes.some((decl) => decl.prop === 'display' && decl.value === 'none')
      })
    }
  })
  assert.ok(found)
})

test('there is one text utility per type role', () => {
  for (const role of [
    'display',
    'screen-title',
    'panel-title',
    'body',
    'data',
    'label',
    'caption',
  ]) {
    assert.ok(declarationsOf(css, `.ap-u-text-${role}`), role)
  }
})

test('the focusable visually-hidden variant reappears on focus', () => {
  assert.ok(
    declarationsOf(css, '.ap-u-visually-hidden-focusable:where(:not(:focus, :focus-within))'),
  )
})

test('spacing utilities set logical margins and paddings from the space scale', () => {
  const sides = {
    '': '',
    x: '-inline',
    y: '-block',
    t: '-block-start',
    b: '-block-end',
    s: '-inline-start',
    e: '-inline-end',
  }
  for (const [side, suffix] of Object.entries(sides)) {
    for (const [letter, property] of [
      ['m', 'margin'],
      ['p', 'padding'],
    ]) {
      const prop = `${property}${suffix}`
      assert.deepEqual(declarationsOf(css, `.ap-u-${letter}${side}-0`), { [prop]: '0' })
      for (const step of ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl']) {
        assert.deepEqual(declarationsOf(css, `.ap-u-${letter}${side}-${step}`), {
          [prop]: `var(--ap-space-${step})`,
        })
      }
    }
    assert.deepEqual(declarationsOf(css, `.ap-u-m${side}-auto`), { [`margin${suffix}`]: 'auto' })
    assert.equal(declarationsOf(css, `.ap-u-p${side}-auto`), null)
  }
})

test('a single side or axis comes after the wider spacing class, and variants after both', () => {
  const order = rules(css).flatMap((rule) => rule.selectors)
  const at = (selector) => order.indexOf(selector)
  assert.ok(at('.ap-u-p-md') < at('.ap-u-px-0'))
  assert.ok(at('.ap-u-px-0') < at('.ap-u-ps-lg'))
  assert.ok(at('.ap-u-m-md') < at('.ap-u-mt-0'))
  assert.ok(at('.ap-u-mt-0') < at('.ap-u-m-xl\\@sm'))
  assert.ok(at('.ap-u-m-xl\\@sm') < at('.ap-u-mt-0\\@md'))
})

test('spacing utilities follow steps added to the space scale', () => {
  const custom = compileConfigured('$space: (huge: 64px)')
  assert.deepEqual(declarationsOf(custom, '.ap-u-py-huge\\@lg'), {
    'padding-block': 'var(--ap-space-huge)',
  })
})

test('flex utilities set direction, wrap, justification and alignment', () => {
  const families = {
    'flex-direction': {
      'flex-row': 'row',
      'flex-row-reverse': 'row-reverse',
      'flex-column': 'column',
      'flex-column-reverse': 'column-reverse',
    },
    'flex-wrap': {
      'flex-wrap': 'wrap',
      'flex-nowrap': 'nowrap',
      'flex-wrap-reverse': 'wrap-reverse',
    },
    'justify-content': {
      'justify-start': 'flex-start',
      'justify-end': 'flex-end',
      'justify-center': 'center',
      'justify-between': 'space-between',
      'justify-around': 'space-around',
      'justify-evenly': 'space-evenly',
    },
    'align-items': {
      'align-start': 'flex-start',
      'align-end': 'flex-end',
      'align-center': 'center',
      'align-baseline': 'baseline',
      'align-stretch': 'stretch',
    },
    'align-self': {
      'align-self-auto': 'auto',
      'align-self-start': 'flex-start',
      'align-self-end': 'flex-end',
      'align-self-center': 'center',
      'align-self-baseline': 'baseline',
      'align-self-stretch': 'stretch',
    },
    'align-content': {
      'align-content-start': 'flex-start',
      'align-content-end': 'flex-end',
      'align-content-center': 'center',
      'align-content-between': 'space-between',
      'align-content-around': 'space-around',
      'align-content-evenly': 'space-evenly',
      'align-content-stretch': 'stretch',
    },
  }
  for (const [property, classes] of Object.entries(families)) {
    for (const [name, value] of Object.entries(classes)) {
      assert.deepEqual(declarationsOf(css, `.ap-u-${name}`), { [property]: value }, name)
      assert.deepEqual(declarationsOf(css, `.ap-u-${name}\\@md`), { [property]: value }, name)
    }
  }
})

test('gap utilities take the space scale on both axes or one', () => {
  for (const [name, property] of [
    ['gap', 'gap'],
    ['gap-x', 'column-gap'],
    ['gap-y', 'row-gap'],
  ]) {
    assert.deepEqual(declarationsOf(css, `.ap-u-${name}-0`), { [property]: '0' })
    for (const step of ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl']) {
      assert.deepEqual(declarationsOf(css, `.ap-u-${name}-${step}\\@lg`), {
        [property]: `var(--ap-space-${step})`,
      })
    }
  }
  const order = rules(css).flatMap((rule) => rule.selectors)
  assert.ok(order.indexOf('.ap-u-gap-md') < order.indexOf('.ap-u-gap-x-0'))
  assert.ok(order.indexOf('.ap-u-gap-x-0') < order.indexOf('.ap-u-gap-lg\\@sm'))
  assert.deepEqual(declarationsOf(compileConfigured('$space: (huge: 64px)'), '.ap-u-gap-y-huge'), {
    'row-gap': 'var(--ap-space-huge)',
  })
})

// Compiles `@include ap.utilities(<map>)` after the configured `@use`.
const custom = (map, config = '') =>
  compileFixture(
    `@use 'index' as ap${config ? ` with (${config})` : ''};\n@include ap.utilities(${map});`,
  )

test('utilities() names classes <class>-<value> and sets every listed property', () => {
  const css = custom(
    '(px: (property: (padding-inline-start, padding-inline-end), values: (0: 0, md: ap.space(md))))',
  )
  assert.deepEqual(declarationsOf(css, '.ap-u-px-md'), {
    'padding-inline-start': 'var(--ap-space-md)',
    'padding-inline-end': 'var(--ap-space-md)',
  })
  assert.ok(declarationsOf(css, '.ap-u-px-0'))
})

test('utilities() takes value lists, a custom class, value names only or a class alone', () => {
  const css = custom(`(
    overflow: (property: overflow, values: (auto, hidden)),
    place: (property: place-items, class: center, values: (null: center)),
    pos: (property: position, class: null, values: (relative: relative)),
  )`)
  assert.deepEqual(declarationsOf(css, '.ap-u-overflow-hidden'), { overflow: 'hidden' })
  assert.deepEqual(declarationsOf(css, '.ap-u-center'), { 'place-items': 'center' })
  assert.deepEqual(declarationsOf(css, '.ap-u-relative'), { position: 'relative' })
})

test('utilities() emits mobile-first variants after the base classes, in breakpoint order', () => {
  const css = custom(
    `(gap: (property: gap, values: (sm: ap.space(sm)), responsive: true),
      wrap: (property: flex-wrap, values: (yes: wrap), responsive: (lg)))`,
  )
  const order = rules(css).flatMap((rule) => rule.selectors)
  assert.deepEqual(order, [
    '.ap-u-gap-sm',
    '.ap-u-wrap-yes',
    '.ap-u-gap-sm\\@sm',
    '.ap-u-gap-sm\\@md',
    '.ap-u-gap-sm\\@lg',
    '.ap-u-wrap-yes\\@lg',
    '.ap-u-gap-sm\\@xl',
  ])
  const media = []
  postcss.parse(css).walkAtRules('media', (rule) => media.push(rule.params))
  assert.deepEqual(media, [
    '(min-width: 36em)',
    '(min-width: 48em)',
    '(min-width: 64em)',
    '(min-width: 80em)',
  ])
})

test('utilities() lands in the utilities layer and declares the layer order first', () => {
  const css = custom('(gap: (property: gap, values: (sm: 1px)))')
  assert.deepEqual(topLevelAtRules(css), [
    '@layer astrostyle.generic, astrostyle.elements, astrostyle.objects, astrostyle.components, astrostyle.utilities',
    '@layer astrostyle.utilities',
  ])
  assert.equal(rules(css)[0].layer, 'astrostyle.utilities')
})

test('utilities() follows $prefix, $scope and $layer', () => {
  const css = custom(
    '(gap: (property: gap, values: (sm: 1px)))',
    "$prefix: 'x', $scope: '.app', $layer: 'ui'",
  )
  assert.ok(declarationsOf(css, '.x-u-gap-sm:where(.app, .app *)'))
  assert.equal(rules(css)[0].layer, 'ui.utilities')
})

test('utilities() rejects invalid definitions', () => {
  const error = (map) => compileError(`@use 'index' as ap; @include ap.utilities(${map});`)
  assert.match(error('(gap: 1)'), /utility `gap` must be a map/)
  assert.match(error('(gap: (values: (a: 1)))'), /utility `gap` needs a `property`/)
  assert.match(error('(gap: (property: gap))'), /utility `gap` needs `values`/)
  assert.match(error('(gap: (property: gap, values: (a: 1), size: 1))'), /unknown key `size`/)
  assert.match(error('(gap: (property: gap, values: ("1/2": 1)))'), /`1\/2` is not a valid/)
  assert.match(
    error('(gap: (property: gap, values: (a: 1), responsive: (xxl)))'),
    /unknown breakpoint `xxl`/,
  )
  assert.match(
    error('(gap: (property: gap, class: null, values: (null: 1)))'),
    /neither a class nor a value name/,
  )
})

const namespaces = {
  'astrostyle.objects': 'ap-o-',
  'astrostyle.components': 'ap-c-',
  'astrostyle.utilities': 'ap-u-',
}

test('every class in a layer carries that layer namespace', () => {
  for (const rule of rules(css)) {
    const prefix = namespaces[rule.layer]
    if (!prefix) continue
    for (const selector of rule.selectors) {
      selectorParser((root) => {
        root.walkClasses((node) => {
          assert.ok(node.value.startsWith(prefix), `${node.value} in ${rule.layer}`)
        })
      }).processSync(selector)
    }
  }
})

test('$emit-utilities: false leaves the utilities layer out', () => {
  const bare = compileConfigured('$emit-utilities: false')
  assert.equal(rules(bare).filter((r) => r.layer === 'astrostyle.utilities').length, 0)
  assert.ok(rules(css).filter((r) => r.layer === 'astrostyle.utilities').length > 10)
  assert.match(bare, /astrostyle\.components, astrostyle\.utilities;/)
})
