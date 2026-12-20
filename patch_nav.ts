import { readFileSync, writeFileSync } from 'fs';

let nav = readFileSync('src/components/Navigation.tsx', 'utf-8');
const anchor = `  const navItems = [
    { name: 'Roster', path: '/dashboard', icon: Shield },`;
const hook = `  const navItems = [
    { name: 'Roster', path: '/dashboard', icon: Shield },
    { name: 'Companions', path: '/companions', icon: Heart },
    { name: 'Achievements', path: '/achievements', icon: Trophy },`;
if (!nav.includes("path: '/companions'")) {
    nav = nav.replace(anchor, hook);
    writeFileSync('src/components/Navigation.tsx', nav);
}
