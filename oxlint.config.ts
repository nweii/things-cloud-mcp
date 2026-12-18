// Oxlint config for this fork only: Cloudflare's preset plus three vendored anti-slop rules.
// Rules that upstream's code breaks by design are off below, each with its reason, so lint
// holds new code to the patterns the codebase already follows. This setup is never sent upstream.
import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  ...cloudflare,
  ignorePatterns: [...cloudflare.ignorePatterns, "tools/oxlint/anti-slop/**", "public/**"],
  jsPlugins: [...cloudflare.jsPlugins, { name: "anti-slop", specifier: "./tools/oxlint/anti-slop/index.ts" }],
  rules: {
    ...cloudflare.rules,
    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-shape-in-symbol-names": "error",

    // Things Cloud payloads are untyped wire JSON. The code reads them as `any` and validates
    // their shape at runtime in State.update, so the any-tracking rules would flag every read.
    "typescript/no-explicit-any": "off",
    "typescript/no-unsafe-member-access": "off",
    "typescript/no-unsafe-assignment": "off",
    "typescript/no-unsafe-return": "off",
    "typescript/no-unsafe-argument": "off",
    "typescript/use-unknown-in-catch-callback-variable": "off",
    "typescript/no-unsafe-call": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "quality/no-unsafe-dictionary-type": "off",
    // Explicit return and record types document wire shapes the code builds by hand.
    "quality/no-known-value-widening": "off",
    // Casts sit on decoded JSON and are followed by runtime checks, not SAFETY comments.
    "anti-slop/require-safety-comment-for-type-assertion": "off",
    "typescript/no-unnecessary-type-assertion": "off",
    // Session methods run only after a sync has set `this.state`, and read it with `!`.
    "typescript/no-non-null-assertion": "off",
    // Empty catches are deliberate fallbacks (optional share links, malformed input, a failed
    // reconciliation read that falls through to the fail-closed error).
    "no-empty": "off",
    // Wrapped errors become tool error text, and the Worker never logs Things responses, so the
    // prefixed message is the useful part; a `cause` would not reach anyone.
    "preserve-caught-error": "off",
    // `new Promise((r) => setTimeout(r, ms))` is the codebase's sleep.
    "no-promise-executor-return": "off",
    // Helpers stay beside the handler that uses them.
    "unicorn/consistent-function-scoping": "off",
    // A failed tool call is logged to the Worker's logs; that is the operator log.
    "no-console": "off",
    // Brace style for one-line branches is mixed upstream.
    curly: "off",
    // Code style upstream uses throughout.
    "typescript/array-type": "off",
    "typescript/consistent-type-imports": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/catch-error-name": "off",
    "unicorn/prefer-string-replace-all": "off",
    "unicorn/prefer-number-properties": "off",
    "unicorn/prefer-single-call": "off",
    "unicorn/prefer-structured-clone": "off",
    "unicorn/prefer-set-has": "off",
    "unicorn/prefer-at": "off",
    "unicorn/no-hex-escape": "off",
    "unicorn/text-encoding-identifier-case": "off",
  },
});
