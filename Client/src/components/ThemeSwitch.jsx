import { Moon, Sun } from "lucide-react";
import { useAppearance } from "../hooks/useAppearance";

export default function ThemeSwitch() {
  const [dark, toggle] = useAppearance();
  const label = `Switch to ${dark ? "light" : "dark"} mode`;
  return <button className="tool" title={label} aria-label={label} onClick={toggle}>
    {dark ? <Sun size={17}/> : <Moon size={17}/>}
  </button>;
}
