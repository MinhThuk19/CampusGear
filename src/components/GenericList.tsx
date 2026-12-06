
import { Fragment, type ReactNode } from 'react';

interface GenericListProps<T> {
    data: T[];
    keyExtractor: (item: T) => string;
    renderItem: (item: T, index: number) => ReactNode;
}

export function GenericList<T>({
    data,
    keyExtractor,
    renderItem,
}: GenericListProps<T>) {
    return (
        <>
            {data.map((item, index) => (
                <Fragment key={keyExtractor(item)}>
                    {renderItem(item, index)}
                </Fragment>
            ))}
        </>
    );
}
