// components/TableBody.jsx
import React, { useState } from 'react';
import { Button, Form, ListGroup } from 'react-bootstrap';
import { BsTrashFill, BsPencilFill, BsCheckLg, BsXLg, BsArrowUp, BsArrowDown } from 'react-icons/bs';

const TableBody = ({
    items,
    setList,
    onDelete,
    handleDragStart,
    handleDragEnter,
    handleDrop,
    handleMove,
    isDuplicate,
    isEditing,
    isMobile = false
}) => {
    const [editingItemId, setEditingItemId] = useState(null);
    const [draftItem, setDraftItem] = useState(null);
    const [bulkDrafts, setBulkDrafts] = useState({});
    const [checkedItems, setCheckedItems] = useState({});

    const handleDoubleClick = (id) => {
        setCheckedItems(prevChecked => ({
            ...prevChecked,
            [id]: !prevChecked[id]
        }));
    };

    const handleEditClick = (item) => {
        setEditingItemId(item.id);
        setDraftItem({ ...item });
    };

    const handleSaveClick = (id) => {
        if (!draftItem) return;

        const trimmedName = draftItem.name?.trim() || '';
        const trimmedDescription = draftItem.description?.trim() || '';

        if (!trimmedName) {
            alert("שם המוצר לא יכול להיות ריק.");
            return;
        }

        const updatedItem = { ...draftItem, name: trimmedName, description: trimmedDescription };

        if (isDuplicate(items, updatedItem, id)) {
            alert("הפריט הקיים כבר ברשימה עם אותו שם ותיאור. לא ניתן לשמור כפילות.");
            return;
        }

        setList(prevList => prevList.map(i => (i.id === id ? updatedItem : i)));
        setEditingItemId(null);
        setDraftItem(null);
    };

    const handleCancelClick = () => {
        setEditingItemId(null);
        setDraftItem(null);
    };

    const handleDraftChange = (item, field, value) => {
        if (editingItemId === item.id) {
            setDraftItem(prev => ({ ...prev, [field]: value }));
        } else {
            setBulkDrafts(prev => ({
                ...prev,
                [item.id]: {
                    ...(prev[item.id] || item),
                    [field]: value
                }
            }));
        }
    };

    const handleBulkCommit = (item) => {
        const draft = bulkDrafts[item.id];
        if (!draft) return;

        const trimmedName = draft.name?.trim() || '';
        const trimmedDescription = draft.description?.trim() || '';

        if (!trimmedName) {
            alert("שם המוצר לא יכול להיות ריק.");
            setBulkDrafts(prev => {
                const copy = { ...prev };
                delete copy[item.id];
                return copy;
            });
            return;
        }

        const updatedItem = { ...item, name: trimmedName, description: trimmedDescription };

        if (isDuplicate(items, updatedItem, item.id)) {
            alert("הפריט הקיים כבר ברשימה עם אותו שם ותיאור. לא ניתן לשמור כפילות.");
            setBulkDrafts(prev => {
                const copy = { ...prev };
                delete copy[item.id];
                return copy;
            });
            return;
        }

        setList(prevList => prevList.map(i => (i.id === item.id ? updatedItem : i)));
        setBulkDrafts(prev => {
            const copy = { ...prev };
            delete copy[item.id];
            return copy;
        });
    };

    const getInputValues = (item) => {
        if (editingItemId === item.id && draftItem) return draftItem;
        if (bulkDrafts[item.id]) return bulkDrafts[item.id];
        return item;
    };

    const confirmDelete = (item) => {
        const descriptionSnippet = item.description ? ` (${item.description})` : "";
        const message = `האם אתה בטוח שברצונך למחוק את "${item.name}"${descriptionSnippet}?`;

        if (window.confirm(message)) {
            onDelete(item.id);
        }
    };

    const mobileBtnClass = isMobile ? 'px-2 py-1 d-inline-flex align-items-center justify-content-center' : '';

    const renderActionButtons = (item, index) => {
        if (isEditing) {
            return (
                <div className="d-flex justify-content-end gap-1 flex-shrink-0">
                    {isMobile && handleMove && (
                        <>
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                className={mobileBtnClass}
                                onClick={() => handleMove(index, 'up')}
                                disabled={index === 0}
                                aria-label="Move up"
                            >
                                <BsArrowUp size={15} />
                            </Button>
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                className={mobileBtnClass}
                                onClick={() => handleMove(index, 'down')}
                                disabled={index === items.length - 1}
                                aria-label="Move down"
                            >
                                <BsArrowDown size={15} />
                            </Button>
                        </>
                    )}
                    <Button
                        variant="danger"
                        size="sm"
                        className={mobileBtnClass}
                        onClick={() => confirmDelete(item)}
                        aria-label="Delete"
                    >
                        <BsTrashFill size={15} />
                    </Button>
                </div>
            );
        }

        if (editingItemId === item.id) {
            return (
                <div className="d-flex justify-content-end gap-1 flex-shrink-0">
                    <Button
                        variant="success"
                        size="sm"
                        className={mobileBtnClass}
                        onClick={() => handleSaveClick(item.id)}
                        disabled={checkedItems[item.id]}
                        aria-label="Save"
                    >
                        <BsCheckLg size={15} />
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        className={mobileBtnClass}
                        onClick={handleCancelClick}
                        disabled={checkedItems[item.id]}
                        aria-label="Cancel"
                    >
                        <BsXLg size={15} />
                    </Button>
                </div>
            );
        }

        return (
            <div className="d-flex justify-content-center gap-1 flex-shrink-0">
                <Button
                    variant="warning"
                    size="sm"
                    className={mobileBtnClass}
                    onClick={() => handleEditClick(item)}
                    disabled={checkedItems[item.id]}
                    aria-label="Edit"
                >
                    <BsPencilFill size={15} />
                </Button>
                <Button
                    variant="danger"
                    size="sm"
                    className={mobileBtnClass}
                    onClick={() => confirmDelete(item)}
                    disabled={checkedItems[item.id]}
                    aria-label="Delete"
                >
                    <BsTrashFill size={15} />
                </Button>
            </div>
        );
    };

    if (isMobile) {
        return (
            <ListGroup variant="flush">
                {items.map((item, index) => {
                    const showFormControls = isEditing || editingItemId === item.id;
                    const isChecked = !isEditing && checkedItems[item.id];
                    const currentValues = getInputValues(item);

                    return (
                        <ListGroup.Item
                            key={item.id}
                            onDoubleClick={!showFormControls ? () => handleDoubleClick(item.id) : undefined}
                            className={`py-2 px-3 ${isChecked ? 'bg-light text-muted text-decoration-line-through' : ''}`}
                        >
                            <div className="d-flex align-items-start justify-content-between gap-2">
                                <span
                                    className="badge bg-secondary rounded-pill mt-1 flex-shrink-0"
                                    style={{ fontSize: '0.82rem' }}
                                >
                                    {index + 1}
                                </span>

                                <div className="flex-grow-1 min-w-0">
                                    {showFormControls ? (
                                        <div className="d-flex flex-column gap-2">
                                            <Form.Control
                                                type="text"
                                                size="sm"
                                                className="py-1"
                                                style={{ fontSize: '0.95rem' }}
                                                value={currentValues.name}
                                                onChange={(e) => handleDraftChange(item, 'name', e.target.value)}
                                                onBlur={isEditing ? () => handleBulkCommit(item) : undefined}
                                                placeholder="שם המוצר"
                                                required
                                            />
                                            <Form.Control
                                                type="text"
                                                size="sm"
                                                className="py-1"
                                                style={{ fontSize: '0.95rem' }}
                                                value={currentValues.description}
                                                onChange={(e) => handleDraftChange(item, 'description', e.target.value)}
                                                onBlur={isEditing ? () => handleBulkCommit(item) : undefined}
                                                placeholder="תיאור/כמות"
                                            />
                                            <div className="mt-1">
                                                {renderActionButtons(item, index)}
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className="fw-semibold text-break" style={{ fontSize: '0.98rem', lineHeight: 1.3 }}>
                                                {item.name}
                                            </div>
                                            {item.description && (
                                                <div className="text-muted text-break" style={{ fontSize: '0.88rem', lineHeight: 1.25 }}>
                                                    {item.description}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {!showFormControls && (
                                    <div className="flex-shrink-0">
                                        {renderActionButtons(item, index)}
                                    </div>
                                )}
                            </div>
                        </ListGroup.Item>
                    );
                })}
            </ListGroup>
        );
    }

    return (
        <React.Fragment>
            {items.map((item, index) => {
                const showFormControls = isEditing || editingItemId === item.id;
                const isChecked = !isEditing && checkedItems[item.id];
                const currentValues = getInputValues(item);

                return (
                    <tr
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragEnter={(e) => handleDragEnter(e, index)}
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        onDoubleClick={!showFormControls ? () => handleDoubleClick(item.id) : undefined}
                        className={isChecked ? 'text-muted text-decoration-line-through' : ''}
                    >
                        <td className="text-center align-middle">{index + 1}</td>

                        {showFormControls ? (
                            <React.Fragment>
                                <td className="align-middle">
                                    <Form.Control
                                        type="text"
                                        value={currentValues.name}
                                        onChange={(e) => handleDraftChange(item, 'name', e.target.value)}
                                        onBlur={isEditing ? () => handleBulkCommit(item) : undefined}
                                        required
                                    />
                                </td>
                                <td className="align-middle">
                                    <Form.Control
                                        type="text"
                                        value={currentValues.description}
                                        onChange={(e) => handleDraftChange(item, 'description', e.target.value)}
                                        onBlur={isEditing ? () => handleBulkCommit(item) : undefined}
                                    />
                                </td>
                            </React.Fragment>
                        ) : (
                            <React.Fragment>
                                <td className="align-middle text-break" title={item.name}>
                                    {item.name}
                                </td>
                                <td className="align-middle text-break" title={item.description}>
                                    {item.description}
                                </td>
                            </React.Fragment>
                        )}

                        <td className="text-center align-middle">
                            {renderActionButtons(item, index)}
                        </td>
                    </tr>
                );
            })}
        </React.Fragment>
    );
};

export default TableBody;