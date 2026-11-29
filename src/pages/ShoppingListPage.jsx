import { useState, useRef, useEffect, useMemo } from 'react';
import { Container, Form, Button, Row, Col, Card, Badge } from 'react-bootstrap';
import ShoppingListTable from '../components/ShoppingListTable';
import ManualEditModal from '../components/ManualEditModal';
import { BsUpload, BsDownload, BsTrash, BsPlusLg } from 'react-icons/bs';
import { mergeLists, convertObjectToList, isValidItemArray, isDuplicate } from '../utils/listUtils';

const serializeList = (list) =>
    JSON.stringify(list.map(({ name, description }) => ({ name: name.trim(), description: description.trim() })));

const normalizeJsonFileName = (inputName, fallback = 'shopping-list.json') => {
    const trimmed = (inputName ?? '').trim();
    if (!trimmed) return fallback;
    return trimmed.toLowerCase().endsWith('.json') ? trimmed : `${trimmed}.json`;
};

const ShoppingListPage = () => {
    const [shoppingList, setShoppingList] = useState([]);
    const [savedSnapshot, setSavedSnapshot] = useState('[]');
    const [newItem, setNewItem] = useState({ name: '', description: '' });
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [lastFileName, setLastFileName] = useState(null);
    const [savedFileName, setSavedFileName] = useState(null);
    const [scrollTrigger, setScrollTrigger] = useState(0);
    const importFileRef = useRef(null);
    const mergeFileRef = useRef(null);

    const hasUnsavedChanges = useMemo(() => {
        return serializeList(shoppingList) !== savedSnapshot;
    }, [shoppingList, savedSnapshot]);

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasUnsavedChanges]);

    const handleFileChange = (event, type) => {
        const file = event.target.files[0];
        if (file) {
            const fileName = file.name;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    let parsedData = JSON.parse(e.target.result);

                    if (!Array.isArray(parsedData) && typeof parsedData === 'object' && parsedData !== null) {
                        parsedData = convertObjectToList(parsedData);
                    }

                    if (!isValidItemArray(parsedData)) {
                        alert("קובץ JSON לא תקין. אנא נסה שוב.");
                        return;
                    }

                    const uniqueImportedData = mergeLists([], parsedData);

                    if (type === 'import') {
                        setShoppingList(uniqueImportedData);
                        setSavedSnapshot(serializeList(uniqueImportedData));
                        setLastFileName(fileName);
                        setSavedFileName(fileName);
                    } else if (type === 'merge') {
                        setShoppingList(prevList => mergeLists(prevList, uniqueImportedData));
                        if (!lastFileName) setLastFileName(fileName);
                    }
                } catch (error) {
                    console.error("Import error:", error);
                    alert("קובץ JSON לא תקין. אנא נסה שוב.");
                }
            };
            reader.readAsText(file);
        }
        event.target.value = null;
    };

    const handleDownload = () => {
        const defaultName = normalizeJsonFileName(lastFileName || savedFileName || 'shopping-list.json');
        const enteredName = window.prompt("הזן שם קובץ לשמירה:", defaultName);

        if (enteredName === null) {
            return;
        }

        const fileName = normalizeJsonFileName(enteredName, defaultName);

        const formattedData = shoppingList.map(({ name, description }) => ({
            name,
            description
        }));

        const jsonString = JSON.stringify(formattedData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setLastFileName(fileName);
        setSavedFileName(fileName);
        setSavedSnapshot(serializeList(shoppingList));
    };

    const promptSaveIfChanged = () => {
        if (hasUnsavedChanges) {
            if (window.confirm("הקובץ שונה ולא נשמר. האם ברצונך לשמור את השינויים לפני שתמשיך?")) {
                handleDownload();
            }
        }
    };

    const handleImportClick = () => {
        promptSaveIfChanged();
        importFileRef.current.click();
    };

    const handleMergeClick = () => mergeFileRef.current.click();

    const handleAdd = (e) => {
        e.preventDefault();

        const trimmedName = newItem.name.trim();
        const trimmedDescription = newItem.description.trim();

        if (trimmedName) {
            const itemToCheck = {
                name: trimmedName,
                description: trimmedDescription
            };

            if (isDuplicate(shoppingList, itemToCheck)) {
                alert(`הפריט "${trimmedName}" עם התיאור "${trimmedDescription}" כבר קיים ברשימה.`);
                return;
            }

            setShoppingList(prevList => [...prevList, {
                name: trimmedName,
                description: trimmedDescription,
                id: crypto.randomUUID(),
            }]);

            setNewItem({ name: '', description: '' });
            setScrollTrigger(prev => prev + 1);
        }
    };

    const handleDelete = (id) => {
        setShoppingList(prevList => prevList.filter(item => item.id !== id));
    };

    const handleClearList = () => {
        promptSaveIfChanged();
        if (window.confirm("האם אתה בטוח שברצונך למחוק את כל הפריטים מהרשימה?")) {
            setShoppingList([]);
            setSavedSnapshot('[]');
            setLastFileName(null);
            setSavedFileName(null);
        }
    };

    const handleAddManually = (newItems) => {
        if (newItems && newItems.length > 0) {
            setShoppingList(prevList => {
                const merged = mergeLists(prevList, newItems);
                if (merged.length !== prevList.length) {
                    setScrollTrigger(prev => prev + 1);
                }
                return merged;
            });
        }
    };

    return (
        <Container className="my-2 my-md-5 px-2 px-md-3" dir="rtl">
            <Card className="shadow-sm mb-2 mb-md-4 border-0 bg-light">
                <Card.Body className="p-2 p-md-4">
                    <Row className="gy-2 gy-md-3 align-items-center">
                        <Col xs={12} md={5}>
                            <div className="d-flex align-items-center justify-content-between justify-content-md-start gap-2 gap-md-3">
                                <h2 className="mb-0 fs-5 fs-md-3 text-primary">
                                    {isEditing ? 'מצב עריכה' : 'רשימת קניות'}
                                </h2>
                                <Form.Check
                                    type="switch"
                                    id="custom-switch"
                                    label={isEditing ? 'מצב עריכה' : 'מצב צפייה'}
                                    checked={isEditing}
                                    onChange={(e) => setIsEditing(e.target.checked)}
                                    className="d-md-none m-0 small"
                                />
                            </div>
                            <div className="mt-1 mt-md-2 text-muted small d-flex flex-wrap gap-2 gap-md-3 align-items-center">
                                <span>סה"כ פריטים: <strong>{shoppingList.length}</strong> 🛒</span>
                                {(lastFileName || hasUnsavedChanges) && (
                                    <span className="text-break d-inline-flex align-items-center gap-1">
                                        קובץ:{' '}
                                        <strong dir="ltr">
                                            {lastFileName || 'רשימה חדשה'}
                                        </strong>
                                        {hasUnsavedChanges && (
                                            <Badge bg="warning" text="dark" className="ms-1">
                                                לא נשמר
                                            </Badge>
                                        )}
                                    </span>
                                )}
                            </div>
                        </Col>

                        <Col xs={12} md={7}>
                            <div className="d-flex flex-wrap align-items-center justify-content-md-end gap-1 gap-md-2">
                                <Form.Check
                                    type="switch"
                                    id="custom-switch-desktop"
                                    label={isEditing ? 'מצב עריכה' : 'מצב צפייה'}
                                    checked={isEditing}
                                    onChange={(e) => setIsEditing(e.target.checked)}
                                    className="d-none d-md-block ms-3"
                                />

                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setShowModal(true)}
                                    className="d-inline-flex align-items-center gap-1 flex-fill flex-md-grow-0 justify-content-center py-1 py-md-2 px-2 px-md-3"
                                >
                                    <BsPlusLg /> הוספה ידנית
                                </Button>

                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={handleImportClick}
                                    className="d-inline-flex align-items-center gap-1 flex-fill flex-md-grow-0 justify-content-center py-1 py-md-2 px-2 px-md-3"
                                >
                                    <BsUpload /> ייבוא
                                </Button>

                                {(shoppingList.length > 0 || lastFileName) && (
                                    <>
                                        {shoppingList.length > 0 && (
                                            <>
                                                <Button
                                                    variant="outline-info"
                                                    size="sm"
                                                    onClick={handleMergeClick}
                                                    className="d-inline-flex align-items-center gap-1 flex-fill flex-md-grow-0 justify-content-center py-1 py-md-2 px-2 px-md-3"
                                                >
                                                    <BsUpload /> מיזוג
                                                </Button>
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={handleDownload}
                                                    className="d-inline-flex align-items-center gap-1 flex-fill flex-md-grow-0 justify-content-center py-1 py-md-2 px-2 px-md-3"
                                                >
                                                    <BsDownload /> ייצוא
                                                </Button>
                                            </>
                                        )}
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={handleClearList}
                                            className="d-inline-flex align-items-center gap-1 flex-fill flex-md-grow-0 justify-content-center py-1 py-md-2 px-2 px-md-3"
                                        >
                                            <BsTrash /> ניקוי
                                        </Button>
                                    </>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <Form.Control
                type="file"
                ref={importFileRef}
                onChange={(e) => handleFileChange(e, 'import')}
                accept="application/json"
                className="d-none"
            />

            <Form.Control
                type="file"
                ref={mergeFileRef}
                onChange={(e) => handleFileChange(e, 'merge')}
                accept="application/json"
                className="d-none"
            />

            <ShoppingListTable
                items={shoppingList}
                setList={setShoppingList}
                onDelete={handleDelete}
                newItem={newItem}
                setNewItem={setNewItem}
                handleAdd={handleAdd}
                isEditing={isEditing}
                scrollTrigger={scrollTrigger}
                savedFileName={savedFileName}
            />

            <ManualEditModal
                show={showModal}
                handleClose={() => setShowModal(false)}
                handleAddItems={handleAddManually}
            />
        </Container>
    );
};

export default ShoppingListPage;