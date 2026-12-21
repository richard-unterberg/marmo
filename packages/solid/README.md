# marmo

Typed component factory for class names. For SolidJS.

Check the new [docs](https://richard-unterberg.github.io/marmo/) for more information:

https://richard-unterberg.github.io/marmo/

## 🚩 Transform this

```jsx
const SomeButton = ({ isLoading, ...props }) => {
  const activeClass = createMemo(() => isLoading
    ? "bg-blue-400 text-white"
    : "bg-blue-800 text-blue-200";
  )

  return (
    <button
      {...props}
      class={`transition-all mt-5 border-1 md:text-lg text-normal ${someConfig.transitionDurationEaseClass} ${activeClass} ${
        props.class || ""
      }`}
    >
      {props.children}
    </button>
  );
};
```

## 🌤️ Into

```js
const SomeButton = ma.button`
  text-normal
  md:text-lg
  mt-5
  border-1
  transition-all
  ${someConfig.transitionDurationEaseClass}
  ${({ $isLoading }) => $isLoading && "opacity-90 pointer-events-none"}
`;
```

## Features

- Class name-focused components
- Variants
- Extend components
- Transform components
- Dynamic styles
- TypeScript support
- Tested with SSR Frameworks
- Classname merging

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Basic usage](#basic)
- [Usage with props](#use-with-props)
- [Create Variants](#create-variants)
- [Extend components](#extend)
- [Transform components](#transform)
- [Add CSS Styles](#add-css-styles)
- [Use inside Solid components](#use-inside-solid-components---createmarmo)
- [Add logic headers](#add-logic-headers)
- [Recipes for `ma.extend`](#recipes-for-ma-extend)
  - [Use ma for creating base component](#use-ma-for-creating-base-component)
  - [Auto infer types for props](#auto-infer-types-for-props)
  - [Extending other lib components / `any` as Input](#extending-other-lib-components--any-as-input)

## Getting started

| Solid version | Install | Marmo release |
| --- | --- | --- |
| Solid 1 (>=1.8) | `npm install @marmo/solid` | `1.x` via `latest` |
| Solid 2 (>=2.0.6) | `npm install @marmo/solid@2` | `2.x` after publication |
| Solid 2 (>=2.0.6), following the opt-in tag | `npm install @marmo/solid@solid2` | The published Solid 2 build |

The import path is `@marmo/solid` for both release lines. Solid 1 uses
`solid-js@^1.8.0`. Solid 2 uses Node.js 22.12 or newer and these runtime peers
and Vite development tools.

```sh
npm install solid-js@^2.0.6 @solidjs/web@^2.0.6
npm install -D @solidjs/vite-plugin@^3.0.1 vite@^8.3.7
```

Configure Vite with `solidPlugin()` from `@solidjs/vite-plugin` and set
`"jsx": "preserve"` and `"jsxImportSource": "@solidjs/web"` in TypeScript.
For bundled apps, you can add `-D` to the Marmo install command. Use a regular
dependency when packages or deployments resolve Marmo at runtime.

Solid 2 accepts strings, conditional objects, and nested arrays in `class`.
Marmo merges them after its generated classes.

```tsx
const Panel = ma.div`rounded p-2 text-sm`
const Example = (props: { roomy: boolean }) => (
  <Panel class={["p-4", { "p-6": props.roomy }]}>Content</Panel>
)
```


## Basic

Create a component by calling `ma` with a tag name and a template literal
string.

```tsx
import ma from "@marmo/solid";

const Container = ma.div`
  py-2
  px-5
  min-h-24
`;
// transforms to: <div class="py-2 px-5 min-h-24" />
```

### Use with props

Pass props to the component and use them in the template literal string and in
the component prop validation.

```tsx
// hey typescript
interface ButtonProps {
  $isActive?: boolean;
  $isLoading?: boolean;
}
const SomeButton = ma.button<ButtonProps>`
  text-lg
  mt-5
  ${({ $isActive }) => ($isActive ? "bg-blue-400 text-white" : "bg-blue-400 text-blue-200")}
  ${({ $isLoading }) => $isLoading && "opacity-90 pointer-events-none"}
`;
// transforms to <button class="text-lg mt-5 bg-blue-400 text-white opacity-90 pointer-events-none" />
```

### Prefix incoming props with `$`

**we prefix the props incoming to dc with a `$` sign**. This is a important
convention to distinguish dynamic props from the ones we pass to the component.

_This pattern should also avoid conflicts with reserved prop names._

## Create Variants

Create variants by passing an object to the `variants` key like in
[cva](https://cva.style/docs/getting-started/variants). The key should match the
prop name and the value should be a function that returns a string. You could
also re-use the props in the function.

```tsx
interface AlertProps {
  $severity: "info" | "warning" | "error";
  $isActive?: boolean;
}

const Alert = ma.div.variants<AlertProps>({
  // optional
  base: ({ $isActive }) => `
    ${$isActive ? "custom-active" : "custom-inactive"}
    p-4
    rounded-md
  `,
  // required
  variants: {
    $severity: {
      warning: "bg-yellow-100 text-yellow-800",
      info: ({ $isActive }) =>
        `bg-blue-100 text-blue-800 ${$isActive ? "shadow-lg" : ""}`,
      error: ({ $isActive }) =>
        `bg-red-100 text-red-800 ${$isActive ? "ring ring-red-500" : ""}`,
    },
  },
  // optional - used if no variant was found
  defaultVariants: {
    $severity: "info",
  },
});

export default () => <Alert $severity="info" $isActive />;
// outputs: <div class="custom-active p-4 rounded-md bg-blue-100 text-blue-800 shadow-lg" />
```

### Typescript: Separate base props and variants with a second type parameter

As seen above, we also pass `AlertProps` to the variants, which can cause loose
types. If you want to separate the base props from the variants, you can pass a
second type to the `variants` function so that only those props are available in
the variants.

```tsx
interface AlertProps {
  $isActive?: boolean;
}
interface AlertVariants {
  $severity: "info" | "warning" | "error";
}
const Alert = ma.div.variants<AlertProps, AlertVariants>({
  base: `p-4 rounded-md`,
  variants: {
    // in here there are only the keys from AlertVariants available
    $severity: {
      // you can use the props from AlertProps here again
      warning: "bg-yellow-100 text-yellow-800",
      info: (p) =>
        `bg-blue-100 text-blue-800 ${p.$isActive ? "shadow-lg" : ""}`,
      error: (p) =>
        `bg-red-100 text-red-800 ${p.$isActive ? "ring ring-red-500" : ""}`,
    },
  },
  // optional - used if no variant was found
  defaultVariant: {
    $severity: "info",
  },
});
```

## Extend

Extend a component directly by passing the component and the tag name.

```tsx
import MyOtherComponent from "./MyOtherComponent"; // () => <button class="text-lg mt-5" />
import ma from "@marmo/solid";

const Container = ma.extend(MyOtherComponent)`
  py-2
  px-5
  min-h-24
`;
// transforms to: <button class="text-lg mt-5 py-2 px-5 min-h-24" />
```

## Transform

Transform renders an existing marmo component as another intrinsic element.
It keeps the original class logic and `$` props, but TypeScript validates props
against the new element.

```tsx
import ma from "@marmo/solid";

const MyButton = ma.button<{ $toggleCta?: boolean }>`
  absolute
  min-w-300
  ${({ $toggleCta }) => ($toggleCta ? "bg-red-500" : "bg-blue-500")}
`;

export default () => <MyButton $_as="span" $toggleCta />;
// outputs: <span class="absolute min-w-300 bg-red-500" />
```

Use the builder API when you want a reusable transformed component, or add more
classes with a tagged template.

```tsx
const SpanButton = ma.transform(MyButton).span;
const TextSpanButton = ma.transform(MyButton).span`
  text-neutral
  tracking-wide
`;

export default () => <TextSpanButton $toggleCta />;
// outputs: <span class="absolute min-w-300 bg-red-500 text-neutral tracking-wide" />
```

Transform also works with variants and extended marmo components.

```tsx
const VariantDiv = ma.div.variants<{ $size: "sm" | "md" }>({
  base: "absolute min-w-300",
  variants: {
    $size: {
      sm: "w-10 h-10",
      md: "w-20 h-20",
    },
  },
  defaultVariants: {
    $size: "md",
  },
});

const Main = ma.transform(VariantDiv).main`
  text-neutral
  tracking-wide
`;

export default () => <Main $size="sm" role="main" />;
// outputs: <main class="absolute min-w-300 w-10 h-10 text-neutral tracking-wide" role="main" />
```

`ma.transform` only accepts marmo components in v1. Regular Solid
components are not transformable because marmo cannot know where their
classes are attached.

## Add CSS Styles

You can use CSS styles in the template literal string with the `style` function.
This function takes an object with CSS properties and returns a string. We can
use the props from before.

```tsx
// Base:
const StyledButton = ma.button<{ $isDisabled: boolean }>`
  text-blue
  ${(p) =>
  p.style({
    boxShadow: "0 0 5px rgba(0, 0, 0, 0.1)",
    cursor: p.$isDisabled ? "not-allowed" : "pointer",
  })}
`;
export default () => <StyledButton $isDisabled />;
// outputs: <button class="text-blue" style="box-shadow: 0 0 5px rgba(0, 0, 0, 0.1); cursor: not-allowed;" />
```

```tsx
// Extended:
const BaseButton = ma.button<{ $isActive?: boolean }>`
  ${(p) =>
  p.style({
    backgroundColor: p.$isActive ? "green" : "red",
  })}
`;
const ExtendedButton = ma.extend(BaseButton)<{ $isLoading?: boolean }>`
  ${(p) =>
  p.style({
    opacity: p.$isLoading ? 0.5 : 1,
    pointerEvents: p.$isLoading ? "none" : "auto",
  })}
`;
export default () => <ExtendedButton $isActive $isLoading />;
// outputs: <button class="bg-red" style="opacity: 0.5; pointer-events: none;" />
```

### Use inside Solid components - `createMarmo`

Solid components only execute once, so you can safely declare marmo
components inline. When you still want a helper to encapsulate that factory,
`createMarmo` simply evaluates the callback and returns the generated
component.

```tsx
import ma, { createMarmo } from "@marmo/solid";

const WorkoutDay = ({ status }: { status: "completed" | "pending" }) => {
  const StyledDay = createMarmo(() =>
    ma.div.variants({
      base: "rounded border p-4 text-sm",
      variants: {
        $status: {
          completed: "border-green-400 bg-green-50",
          pending: "border-yellow-400 bg-yellow-50",
        },
      },
    })
  );

  return <StyledDay $status={status}>Workout details</StyledDay>;
};
```

The helper mirrors the legacy `useMarmo` API but without dependency tracking
since Solid props are already stable.

### Add logic headers

Use `.logic()` to run arbitrary JavaScript once per render before your class
names or variants are computed. The return value is shallow-merged back into the
props, so you can derive `$` props, DOM attributes, or anything else your
component needs without additional hooks.

```tsx
type DayStatus = "completed" | "pending"

interface WorkoutProps {
  workouts: unknown[]
  allResolved: boolean
  hasCompleted: boolean
  hasSkipped: boolean
  $status?: DayStatus
}

const WorkoutDay = ma.div
  .logic<WorkoutProps>((props) => {
    const status = deriveDayStatus(props)
    return {
      $status: status,
      ["data-status"]: status,
    }
  })
  .variants<WorkoutProps, { $status: DayStatus }>({
    base: "rounded border p-4",
    variants: {
      $status: {
        completed: "bg-green-50 border-green-400",
        pending: "bg-white border-slate-200",
      },
    },
  })

// Consumers only pass raw workout data – the logic header derives $status for you.
<WorkoutDay workouts={workouts} allResolved hasCompleted hasSkipped={false} />
```

> Return values from `.logic()` are merged in order, so later logic calls can
> reference earlier results or override them.

## Recipes for `ma.extend`

With `ma.extend`, you can build upon any base Solid component, adding new styles
and even supporting additional props. This makes it easy to create reusable
component variations without duplicating logic.

```tsx
import { ArrowBigDown } from "lucide-solid";
import ma from "@marmo/solid";

const StyledLucideArrow = ma.extend(ArrowBigDown)`
  md:-right-4.5
  right-1
  slide-in-r-20
`;

// ts: we can pass only props which are accessible on a `lucide-solid` Component
export default () => <StyledLucideArrow stroke="3" />;
```

⚠️ Having problems by extending third party components, see:
[Extending other lib components](#extending-other-lib-components--juggling-with-components-that-are-any)

Now we can define a base component, extend it with additional styles and
classes, and pass properties. You can pass the types to the `extend` function to
get autocompletion and type checking.

```tsx
import ma from "@marmo/solid";

interface StyledSliderItemBaseProps {
  $active: boolean;
}
const StyledSliderItemBase = ma.button<StyledSliderItemBaseProps>`
  absolute
  h-full
  w-full
  left-0
  top-0
  ${(p) => (p.$active ? "animate-in fade-in" : "animate-out fade-out")}
`;

interface NewStyledSliderItemProps extends StyledSliderItemBaseProps {
  $secondBool: boolean;
}
const NewStyledSliderItemWithNewProps = ma.extend(
  StyledSliderItemBase,
)<NewStyledSliderItemProps>`
  rounded-lg
  text-lg
  ${(p) => (p.$active ? "bg-blue" : "bg-red")}
  ${(p) => (p.$secondBool ? "text-underline" : "some-class-here")}
`;

export default () => (
  <NewStyledSliderItemWithNewProps $active $secondBool={false} />
);
// outputs: <button class="absolute h-full w-full left-0 top-0 animate-in fade-in rounded-lg text-lg bg-blue" />
```

### extend from variants

```tsx
interface ButtonProps extends InputHTMLAttributes<HTMLInputElement> {
  $severity: "info" | "warning" | "error";
  $isActive?: boolean;
}

const Alert = ma.input.variants<ButtonProps>({
  base: "p-4",
  variants: {
    $severity: {
      info: (p) =>
        `bg-blue-100 text-blue-800 ${p.$isActive ? "shadow-lg" : ""}`,
    },
  },
});

const ExtendedButton = ma.extend(Alert)<{ $test: boolean }>`
  ${(p) => (p.$test ? "bg-green-100 text-green-800" : "")}
`;

export default () => <ExtendedButton $severity="info" $test />;
// outputs: <input class="p-4 bg-blue-100 text-blue-800 shadow-lg bg-green-100 text-green-800" />
```

### Auto infer types for props

By passing the component, we can validate the component to accept tag related
props. This is useful if you wanna rely on the props for a specific element
without the `$` prefix.

```tsx
// if you pass ma component it's types are validated
const ExtendedButton = ma.extend(ma.button``)`
  some-class
  ${(p) => (p.type === "submit" ? "font-normal" : "font-bold")}
`;

// infers the type of the input element + add new props
const MyInput = ({ ...props }: JSX.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} />
);
const StyledDiv = ma.extend(MyInput)<{ $trigger?: boolean }>`
  bg-white
  ${(p) => (p.$trigger ? "!border-error" : "")}
  ${(p) => (p.type === "submit" ? "font-normal" : "font-bold")}
`;
```

### Extending other lib components / `any` as Input

Unfortunately we cannot infer the type directly of the component if it's `any`
or loosely typed. But we can use a intermediate step to pass the type to the
`extend` function.

```tsx
import type { ComponentProps } from "@solidjs/web";
import { MapView } from "solid-awesome-map";
import { Field, type FieldProps } from "@modular-forms/solid";
import ma, { MaBaseComponent } from "@marmo/solid";

// we need to cast the type to ComponentProps
type StyledMapProps = ComponentProps<typeof MapView>;
const StyledMap: MaBaseComponent<StyledMapProps> = ma.extend(MapView)`
  absolute
  h-full
  w-full
  text-white
  outline-0
`;

export const Component = () => <StyledMap bounds={...} />;

// or with another Solid form library

type FieldComponentProps = ComponentProps<typeof Field> & FieldProps;
const FieldComponent = ({ ...props }: FieldComponentProps) => <Field {...props} />;

const StyledField = ma.extend(FieldComponent)<{ $error: boolean }>`
  theme-form-field
  w-full
  ....
  ${(p) => (p.$error ? "!border-error" : "")}
`;

export const Component = () => <StyledField placeholder="placeholder" name="name" $error />;
```

⚠️ This is a workaround! This is a _bug_ - we should be able to pass the types
directly in the interface in which we pass `$error`. Contributions welcome.

## CommonJS

If you are using CommonJS, you can import the library like this:

```js
const ma = require("@marmo/solid").default;

// or

const { default: ma } = require("@marmo/solid");
```

## Tailwind Merge

@marmo/solid uses [tailwind-merge](https://github.com/dcastil/tailwind-merge)
under the hood to merge class names. The last class name will always win, so you
can use it to override classes.

## Upcoming

- bug / troubleshoot: classnames set by ref.current (useRef) will be overwritten
  as soon component rerenders
  - needs at least a small article in the docs
- `ma.raw()` and `ma.raw.variants()` for only using `ma` syntax for classnames
  (output as string)
- Variants for `ma.extend`
- named lib import for CommonJS (currently only `.default`) -- Means we need to
  remove the named export in the ts file to not duplicate IDE import
  suggestions: --- Change postbuild script to remove named esm export
- Integrate more tests, benchmarks focused on SSR and Solid
- Advanced IDE integration
  - show generated default class on hover
  - enforce autocompletion and tooltips from the used libs

## Inspiration

- [tailwind-styled-component](https://github.com/MathiasGilson/tailwind-styled-component)
- [cva](https://github.com/joe-bell/cva)
- [twin.macro](https://github.com/ben-rogerson/twin.macro)
