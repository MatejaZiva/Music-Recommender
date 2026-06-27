import LiquidGlass from "@nkzw/liquid-glass"

export default function LiquidGlassButton({  
  children,
  onClick,
  className = "",}) {

return(
        <>
<LiquidGlass
  displacementScale={64}
  blurAmount={0.1}
  saturation={130}
  aberrationIntensity={2}
  elasticity={0.35}
  cornerRadius={100}
  padding="8px 16px"
  onClick={onClick}
  className={className}>
  {children}
</LiquidGlass>
</>

)}