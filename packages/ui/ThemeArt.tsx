import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, G, Path } from "react-native-svg";
import { isDriver } from "./palette";

// Draw at the edge of the container so wider screens never stretch the artwork.
function Leaf({ transform, fill }: { transform: string; fill: string }) {
  return (
    <G transform={transform}>
      <Path d="M0 0C-12 9-13 25 0 43C13 26 12 10 0 0Z" fill={fill} />
      <Path d="M0 1Q-4 20 0 42Q13 20 0 1" fill="#116F38" opacity={0.16} />
      <Path
        d="M0 0Q-3 18 0 36M-1 15L-7 21M-1 24L5 18"
        stroke="#E1F6CF"
        strokeWidth={0.85}
        fill="none"
      />
    </G>
  );
}

function Garden() {
  return (
    <>
      <Path
        d="M106 -2Q66 2 16 15M103 4Q90 21 90 63"
        stroke="#63A868"
        strokeWidth={2}
        fill="none"
      />
      <Leaf transform="translate(59 6) rotate(78) scale(1.1)" fill="#80C681" />
      <Leaf transform="translate(86 4) rotate(48) scale(1.2)" fill="#57B477" />
      <Leaf transform="translate(98 12) rotate(25)" fill="#80CE88" />
      <Leaf
        transform="translate(94 22) rotate(-13) scale(1.15)"
        fill="#44A975"
      />
      <Leaf transform="translate(91 56) rotate(16) scale(.75)" fill="#91CE78" />
      <G transform="translate(76 19)">
        <Path
          d="M0-4C-8-15-15-2-6 1C-15 8-2 15 0 6C4 16 15 6 6 1C17-4 7-15 0-4Z"
          fill="#FAFFEE"
          stroke="#70B971"
          strokeWidth={1.4}
        />
        <Circle r={3.3} fill="#ECAF42" />
      </G>
    </>
  );
}

function Confetti() {
  return (
    <>
      <Circle
        cx={30}
        cy={15}
        r={7}
        stroke="#EFAC20"
        strokeWidth={3}
        fill="none"
      />
      <Circle cx={50} cy={7} r={2.5} fill="#FB7B35" />
      <Path
        d="M61 17q6-7 9 1t9 1t9 1"
        fill="none"
        stroke="#5289E9"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Circle cx={80} cy={46} r={12} fill="#7852EA" />
      <Circle cx={78} cy={43} r={9} fill="#9674FA" />
      <Circle cx={75} cy={40} r={3} fill="#CCB7FF" />
      <Circle cx={56} cy={32} r={4.5} fill="#FF8A32" />
      <Circle cx={94} cy={62} r={2.5} fill="#E9A52B" />
      <Path
        d="M76 68l5 6"
        stroke="#EC8660"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  );
}

type Placement = "page" | "sheet" | "signIn" | "welcome";

export const ThemeArt = React.memo(function ThemeArt({
  placement = "page",
}: {
  placement?: Placement;
}) {
  const welcome = placement === "welcome";
  const signIn = placement === "signIn";
  const size = signIn ? 94 : welcome ? 78 : 86;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      testID={isDriver ? "driver-confetti" : "customer-garden"}
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden" },
        (placement === "sheet" || signIn) && { borderRadius: 26 },
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          right: 0,
          ...(welcome ? { bottom: 0 } : { top: 0 }),
          opacity: signIn || welcome ? 0.82 : 0.36,
        }}
      >
        {isDriver ? <Confetti /> : <Garden />}
      </Svg>
      {!welcome && (
        <Svg
          width={signIn ? 65 : 72}
          height={signIn ? 65 : 72}
          viewBox="0 0 100 100"
          style={{
            position: "absolute",
            left: 0,
            ...(signIn ? { top: -5 } : { bottom: "12%" }),
            opacity: signIn ? 0.62 : 0.24,
          }}
        >
          <G
            transform={
              signIn ? "translate(100 0) scale(-1 1)" : "rotate(180 50 50)"
            }
          >
            {isDriver ? <Confetti /> : <Garden />}
          </G>
        </Svg>
      )}
    </View>
  );
});

export function ThemedPage({
  children,
  ...props
}: React.ComponentProps<typeof SafeAreaView>) {
  return (
    <SafeAreaView {...props}>
      <ThemeArt />
      {children}
    </SafeAreaView>
  );
}
