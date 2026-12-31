// SCP-261: the ink stamp its cover gets once the file was opened.
import { F, W, H } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the black machine with no window', 'a máquina preta sem vidro'], F('M36 18h78v114H36z') + W('M46 30h32M46 42h32M46 54h32M46 66h32M46 78h32', 5) + W('M91 32h0M103 32h0M91 44h0M103 44h0M91 56h0M103 56h0', 8) + W('M88 74h16', 6) + H(96, 88, 5) + '<path d="M48 98h54v20H48z" class="inkst-h"/>' + F('M66 104h20v14H66z')]
