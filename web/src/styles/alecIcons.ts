import { addCollection } from '@iconify/vue';
import {
  mdiArrowRight, mdiChevronDown, mdiCog, mdiHistory, mdiHome, mdiLogout, mdiMagnify,
  mdiMicrophone, mdiMusicBoxMultiple, mdiPause, mdiPlay, mdiPlaylistMusic, mdiRepeat,
  mdiRepeatOnce, mdiShuffle, mdiShuffleVariant, mdiSkipNext, mdiSkipPrevious, mdiVolumeHigh,
} from '@mdi/js';

const paths = {
  'arrow-right': mdiArrowRight, 'chevron-down': mdiChevronDown, cog: mdiCog,
  history: mdiHistory, home: mdiHome, logout: mdiLogout, magnify: mdiMagnify,
  microphone: mdiMicrophone, 'music-box-multiple': mdiMusicBoxMultiple, pause: mdiPause,
  play: mdiPlay, 'playlist-music': mdiPlaylistMusic, repeat: mdiRepeat,
  'repeat-once': mdiRepeatOnce, shuffle: mdiShuffle, 'shuffle-variant': mdiShuffleVariant,
  'skip-next': mdiSkipNext, 'skip-previous': mdiSkipPrevious, 'volume-high': mdiVolumeHigh,
};

addCollection({ prefix: 'mdi', width: 24, height: 24, icons: Object.fromEntries(
  Object.entries(paths).map(([name, path]) => [name, { body: `<path fill="currentColor" d="${path}"/>` }]),
) });
