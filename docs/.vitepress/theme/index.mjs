import DefaultTheme from 'vitepress/theme';
import GlassPlayground from './components/GlassPlayground.vue';
import GlassSample from './components/GlassSample.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('GlassPlayground', GlassPlayground);
    app.component('GlassSample', GlassSample);
  },
};
