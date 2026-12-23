import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { ref } from 'vue';
import { Avatar, Flex, Listy, Tag, TypographyText } from '../../src';

const meta: Meta = {
  title: 'Manual/Listy',
};

export default meta;

type Story = StoryObj;

interface ListItem {
  id: number;
  content: string;
}

const basicItems: ListItem[] = Array.from({ length: 20 }, (_, index) => ({
  id: index,
  content: `Item ${index}`,
}));

// Basic 复刻 upstream demo/basic.tsx
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="listy-basic-story">
        <Listy
          items={basicItems}
          height={400}
          rowKey={(item: any) => item.id}
          itemRender={(item: any) => item.content}
        />
      </section>
    ),
  }),
};

const contactNames = [
  'Aaron Baker',
  'Alice Adams',
  'Bella Carter',
  'Brian Diaz',
  'Chloe Evans',
  'Colin Foster',
  'Daisy Garcia',
  'David Hayes',
  'Elena Ingram',
  'Eric Jensen',
  'Fiona Kim',
  'Frank Lopez',
  'Grace Miller',
  'Gavin Nguyen',
  'Hannah Ortiz',
  'Henry Parker',
  'Iris Quincy',
  'Ivan Reed',
  'Jack Smith',
  'Julia Turner',
];
const contacts = contactNames.map((name, id) => ({ id, name }));
const avatarColors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae', '#87d068'];

// Group 复刻 upstream demo/group.tsx
export const Group: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="listy-group-story">
        <Listy
          items={contacts}
          rowKey={(item: any) => item.id}
          height={400}
          sticky
          group={{
            key: (contact: any) => contact.name[0],
            title: (letter: any) => String(letter),
          }}
          itemRender={(contact: any) =>
            vNodeToElement(
              <Flex align="center" gap="small">
                <Avatar
                  size="small"
                  style={{
                    backgroundColor:
                      avatarColors[
                        (contact.name.charCodeAt(0) - 65) % avatarColors.length
                      ],
                  }}
                >
                  {contact.name[0]}
                </Avatar>
                {contact.name}
              </Flex>
            )
          }
        />
      </section>
    ),
  }),
};

// Virtual 复刻 upstream demo/virtual.tsx
const virtualItems: ListItem[] = Array.from({ length: 10000 }, (_, index) => ({
  id: index,
  content: `Item ${index}`,
}));

export const Virtual: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="listy-virtual-story">
        <Listy
          virtual
          items={virtualItems}
          height={400}
          rowKey={(item: any) => item.id}
          itemRender={(item: any) => item.content}
        />
      </section>
    ),
  }),
};

// Rich 复刻 upstream demo/rich.tsx
const richUsers = [
  'Olivia',
  'Liam',
  'Emma',
  'Noah',
  'Ava',
  'Ethan',
  'Sophia',
  'Lucas',
];
const richMessages = [
  'commented on your merge request',
  'invited you to the quarterly planning review. Please confirm your availability before Friday.',
  'mentioned you in the design review thread',
  'assigned you a task that is due next Monday.',
];
const richColors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae'];
const notifications = Array.from({ length: 12 }, (_, index) => ({
  id: index,
  user: richUsers[index % richUsers.length],
  message: richMessages[index % richMessages.length],
  time: `${String((8 + index) % 24).padStart(2, '0')}:${String((index * 17) % 60).padStart(2, '0')}`,
}));

export const Rich: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="listy-rich-story">
        <Listy
          items={notifications}
          rowKey={(item: any) => item.id}
          height={400}
          itemRender={(item: any) =>
            vNodeToElement(
              <Flex gap="middle" align="flex-start">
                <Avatar
                  style={{
                    backgroundColor:
                      richColors[
                        richUsers.indexOf(item.user) % richColors.length
                      ],
                    flex: 'none',
                  }}
                >
                  {item.user[0]}
                </Avatar>
                <Flex vertical flex="auto" style={{ minWidth: 0 }}>
                  <Flex justify="space-between" gap="small">
                    <TypographyText strong>{item.user}</TypographyText>
                    <TypographyText type="secondary">
                      {item.time}
                    </TypographyText>
                  </Flex>
                  <TypographyText type="secondary">
                    {item.message}
                  </TypographyText>
                </Flex>
              </Flex>
            )
          }
        />
      </section>
    ),
  }),
};

// Horizontal 复刻 upstream demo/horizontal.tsx
interface HorizontalItem {
  id: number;
  name: string;
  email: string;
  address: string;
  status: string;
}
const horizontalItems: HorizontalItem[] = Array.from(
  { length: 200 },
  (_, index) => ({
    id: index,
    name: `User ${index}`,
    email: `user.${index}@ant.design`,
    address: `No. ${index} Zhongshan Road, Xihu District, Hangzhou`,
    status: index % 2 ? 'Active' : 'Inactive',
  })
);

export const Horizontal: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="listy-horizontal-story">
        <Listy
          virtual
          items={horizontalItems}
          height={400}
          scrollWidth={900}
          style={{ maxWidth: '600px' }}
          rowKey={(item: any) => item.id}
          sticky
          group={{
            key: (item: any) => Math.floor(item.id / 50),
            title: (groupKey: any) =>
              `User ${Number(groupKey) * 50} - ${Number(groupKey) * 50 + 49}`,
          }}
          itemRender={(item: any) =>
            vNodeToElement(
              <Flex gap="middle" align="center">
                <span style={{ flex: '0 0 100px' }}>{item.name}</span>
                <span style={{ flex: '0 0 220px' }}>{item.email}</span>
                <span style={{ flex: '0 0 420px' }}>{item.address}</span>
                <Tag color={item.status === 'Active' ? 'green' : 'default'}>
                  {item.status}
                </Tag>
              </Flex>
            )
          }
        />
      </section>
    ),
  }),
};

// Infinite 复刻 upstream demo/infinite.tsx
interface InfiniteItem {
  id: number;
  content: string;
}
const PAGE_SIZE = 50;
const makePage = (offset: number): InfiniteItem[] =>
  Array.from({ length: PAGE_SIZE }, (_, index) => ({
    id: offset + index,
    content: `Item ${offset + index}`,
  }));

export const Infinite: Story = {
  render: () => {
    const items = ref<InfiniteItem[]>(makePage(0));
    const loading = ref(false);
    const loadingRef = ref(false);
    const loadMore = () => {
      if (loadingRef.value) return;
      loadingRef.value = true;
      loading.value = true;
      window.setTimeout(() => {
        const next = makePage(items.value.length);
        items.value = [...items.value, ...next];
        loadingRef.value = false;
        loading.value = false;
      }, 400);
    };
    return {
      setup: () => () => (
        <section data-testid="listy-infinite-story">
          <Listy
            virtual
            items={items.value}
            rowKey={(item: any) => item.id}
            height={400}
            itemRender={(item: any) => item.content}
            onScroll={(event: any) => {
              const target = event.currentTarget;
              if (
                target.scrollHeight - target.scrollTop - target.clientHeight <=
                200
              ) {
                loadMore();
              }
            }}
          />
          <TypographyText
            type="secondary"
            style={{ display: 'block', marginTop: '8px' }}
          >
            {loading.value
              ? 'Loading...'
              : `${items.value.length} items loaded`}
          </TypographyText>
        </section>
      ),
    };
  },
};
