// components/ShoppingListTable.jsx
import { useRef, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import AddItemForm from './AddItemForm';
import TableBody from './TableBody';

const ShoppingListTable = ({
    items,
    setList,
    onDelete,
    newItem,
    setNewItem,
    handleAdd,
    isEditing,
    scrollTrigger
}) => {
    const dragItem = useRef(null);
    const dragOverItem = useRef(null);
    const mobileScrollRef = useRef(null);
    const desktopScrollRef = useRef(null);

    useEffect(() => {
        if (scrollTrigger > 0) {
            requestAnimationFrame(() => {
                if (mobileScrollRef.current) {
                    mobileScrollRef.current.scrollTo({
                        top: mobileScrollRef.current.scrollHeight,
                        behavior: 'smooth'
                    });
                }
                if (desktopScrollRef.current) {
                    desktopScrollRef.current.scrollTo({
                        top: desktopScrollRef.current.scrollHeight,
                        behavior: 'smooth'
                    });
                }
            });
        }
    }, [scrollTrigger]);

    const handleDragStart = (e, index) => {
        dragItem.current = index;
    };

    const handleDragEnter = (e, index) => {
        dragOverItem.current = index;
    };

    const handleDrop = () => {
        if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) {
            dragItem.current = null;
            dragOverItem.current = null;
            return;
        }
        const _list = [...items];
        const draggedItemContent = _list.splice(dragItem.current, 1)[0];
        _list.splice(dragOverItem.current, 0, draggedItemContent);
        dragItem.current = null;
        dragOverItem.current = null;
        setList(_list);
    };

    const handleMove = (index, direction) => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= items.length) return;

        const _list = [...items];
        const movedItem = _list.splice(index, 1)[0];
        _list.splice(newIndex, 0, movedItem);
        setList(_list);
    };

    const isDuplicate = (list, item, excludeId) => {
        if (!item.name || !item.name.trim()) return true;

        const newItemKey = `${item.name.trim().toLowerCase()}-${item.description.trim().toLowerCase()}`;

        return list.some(existingItem => {
            if (existingItem.id === excludeId) {
                return false;
            }
            const existingKey = `${existingItem.name.trim().toLowerCase()}-${existingItem.description.trim().toLowerCase()}`;
            return existingKey === newItemKey;
        });
    };

    const hasItems = items.length > 0;

    return (
        <div className="shadow-sm rounded-3 mb-4 bg-white">
            {/* Mobile Card List View */}
            <div className="d-md-none">
                {hasItems ? (
                    <div ref={mobileScrollRef} dir="ltr" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                        <div dir="rtl">
                            <TableBody
                                items={items}
                                setList={setList}
                                onDelete={onDelete}
                                handleDragStart={handleDragStart}
                                handleDragEnter={handleDragEnter}
                                handleDrop={handleDrop}
                                handleMove={handleMove}
                                isDuplicate={isDuplicate}
                                isEditing={isEditing}
                                isMobile={true}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="p-4 text-center">
                        <h5 className="mb-2 text-secondary">אין פריטים להצגה</h5>
                        <p className="small text-muted mb-0">התחל על ידי הוספת פריטים למטה או ייבוא רשימה.</p>
                    </div>
                )}

                <AddItemForm
                    newItem={newItem}
                    setNewItem={setNewItem}
                    handleAdd={handleAdd}
                    hasItems={hasItems}
                    isMobile={true}
                />
            </div>

            {/* Desktop Table View */}
            <div
                ref={desktopScrollRef}
                dir="ltr"
                className="d-none d-md-block table-responsive"
                style={{ maxHeight: '65vh', overflowY: 'auto' }}
            >
                <div dir="rtl">
                    <Table striped bordered hover className="mb-0 align-middle">
                        <thead
                            className="bg-dark text-white"
                            style={{ position: 'sticky', top: 0, zIndex: 2 }}
                        >
                            {hasItems ? (
                                <tr>
                                    <th className="text-center col-1">#</th>
                                    <th className="col-3">שם המוצר</th>
                                    <th className="col-5">תיאור/כמות</th>
                                    <th className="text-center col-3">{isEditing ? 'פעולות ומחיקה' : 'פעולות'}</th>
                                </tr>
                            ) : (
                                <tr className="text-center p-0 border-0">
                                    <td colSpan={100} className="p-0 border-0">
                                        <div className="p-5 text-center">
                                            <h4 className="mb-2 text-secondary">אין פריטים להצגה</h4>
                                            <p className="text-muted mb-0">התחל על ידי הוספת פריטים למטה או ייבוא רשימה.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </thead>

                        {hasItems && (
                            <tbody>
                                <TableBody
                                    items={items}
                                    setList={setList}
                                    onDelete={onDelete}
                                    handleDragStart={handleDragStart}
                                    handleDragEnter={handleDragEnter}
                                    handleDrop={handleDrop}
                                    handleMove={handleMove}
                                    isDuplicate={isDuplicate}
                                    isEditing={isEditing}
                                />
                            </tbody>
                        )}

                        <tfoot
                            className="bg-dark text-white"
                            style={{ position: 'sticky', bottom: 0, zIndex: 2 }}
                        >
                            <AddItemForm
                                newItem={newItem}
                                setNewItem={setNewItem}
                                handleAdd={handleAdd}
                                hasItems={hasItems}
                            />
                        </tfoot>
                    </Table>
                </div>
            </div>
        </div>
    );
};

export default ShoppingListTable;