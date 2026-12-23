import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  Typography,
  TypographyLink,
  TypographyParagraph,
  TypographyText,
  TypographyTitle,
} from '../../src';

const meta: Meta = {
  title: 'Manual/Typography',
};

export default meta;

type Story = StoryObj;

// Basic 复刻 upstream demo/basic.tsx 的 Title/Paragraph/Text/Link 组合
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="typography-basic-story">
        <Typography>
          <TypographyTitle>Introduction</TypographyTitle>
          <TypographyParagraph>
            In the process of internal desktop applications development, many
            different design specs and implementations would be involved, which
            might cause designers and developers difficulties and duplication
            and reduce the efficiency of development.
          </TypographyParagraph>
          <TypographyParagraph>
            After massive project practice and summaries, Ant Design, a design
            language for background applications, is refined by Ant UED Team,
            which aims to{' '}
            <TypographyText strong>
              uniform the user interface specs for internal background projects,
              lower the unnecessary cost of design differences and
              implementation and liberate the resources of design and front-end
              development
            </TypographyText>
            .
          </TypographyParagraph>
          <TypographyTitle level={2}>Guidelines and Resources</TypographyTitle>
          <TypographyParagraph>
            We supply a series of design principles, practical patterns and high
            quality design resources (
            <TypographyText code>Sketch</TypographyText> and{' '}
            <TypographyText code>Axure</TypographyText>), to help people create
            their product prototypes beautifully and efficiently.
          </TypographyParagraph>
          <TypographyParagraph>
            Press <TypographyText keyboard>Esc</TypographyText> to exit...
          </TypographyParagraph>
        </Typography>
      </section>
    ),
  }),
};

// TextStyles 复刻 upstream demo/text.tsx 的多种 type 与变体
export const TextStyles: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="typography-text-styles-story">
        <Typography>
          <TypographyParagraph>
            <TypographyText>Ant Design (default)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText type="secondary">
              Ant Design (secondary)
            </TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText type="success">Ant Design (success)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText type="warning">Ant Design (warning)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText type="danger">Ant Design (danger)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText mark>Ant Design (mark)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText code>Ant Design (code)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText keyboard>Ant Design (keyboard)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText underline>Ant Design (underline)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText delete>Ant Design (delete)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText strong>Ant Design (strong)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyText italic>Ant Design (italic)</TypographyText>
          </TypographyParagraph>
          <TypographyParagraph>
            <TypographyLink href="https://ant.design" target="_blank">
              Ant Design (Link)
            </TypographyLink>
          </TypographyParagraph>
        </Typography>
      </section>
    ),
  }),
};

// Titles 复刻 upstream demo/title.tsx 的五级标题
export const Titles: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="typography-titles-story">
        <Typography>
          <TypographyTitle>h1. Ant Design</TypographyTitle>
          <TypographyTitle level={2}>h2. Ant Design</TypographyTitle>
          <TypographyTitle level={3}>h3. Ant Design</TypographyTitle>
          <TypographyTitle level={4}>h4. Ant Design</TypographyTitle>
          <TypographyTitle level={5}>h5. Ant Design</TypographyTitle>
        </Typography>
      </section>
    ),
  }),
};

// Shimmer 复刻 upstream demo/shimmer.tsx
export const Shimmer: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="typography-shimmer-story">
        <TypographyText shimmer>Thinking...</TypographyText>
      </section>
    ),
  }),
};
