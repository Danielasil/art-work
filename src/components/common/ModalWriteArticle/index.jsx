import React,  { useState, useEffect } from "react";
import { Modal, Button } from "antd";
import './index.scss';
import { AiOutlineAlignRight, AiOutlineAlignLeft, AiOutlineAlignCenter   } from "react-icons/ai";

import { $getRoot} from "lexical";

import { FORMAT_TEXT_COMMAND, $getSelection, $isRangeSelection } from "lexical";
import { FORMAT_ELEMENT_COMMAND } from "lexical";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";

import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { LinkNode } from "@lexical/link";
import {
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
} from "@lexical/list";


import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";

const ModalWriteArticle = ({ 
    modalWriteArticleOpen, 
    setModalWriteArticleOpen,

}) => {
    
     
    const editorConfig = {
      namespace: "PostEditor",
      theme: {
        text: {
          bold: "font-bold",
          italic: "italic",
          underline: "underline",
        },
      },
      onError(error) {
        console.error(error);
      },
      nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode],
    };
    
      const handleEditorChange = (editorState, editor) => {
      editorState.read(() => {
        const root = $getRoot();
        const selection = $getSelection();
        setStatus(root.getTextContent());
        });
    };

    function ToolbarPlugin() {
      
      const [editor] = useLexicalComposerContext();
    
      const [isBold, setIsBold] = useState(false);
      const [isItalic, setIsItalic] = useState(false);
      const [isUnderline, setIsUnderline] = useState(false);
    
      const [isBulletList, setIsBulletList] = useState(false);
      const [isNumberList, setIsNumberList] = useState(false);
    
      const [alignment, setAlignment] = useState("left");
    
      const getButtonStyle = (active) => ({
        backgroundColor: active ? "rgba(199, 205, 199, 1)" :
         "rgb(219, 224, 222)",   
         border: "none",
        height: "35px",
        width: "35px",
        borderRadius: "5px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        fontSize: "16px",
        fontWeight: "300",
      });
    
        useEffect(() => {
        return editor.registerUpdateListener(({ editorState }) => {
          editorState.read(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
              setIsBold(selection.hasFormat("bold"));
              setIsItalic(selection.hasFormat("italic"));
              setIsUnderline(selection.hasFormat("underline"));
            }
    
            const parent = selection?.anchor?.getNode()?.getParent();
            setIsBulletList(parent?.getType() === "list" && parent?.getListType() === "bullet");
            setIsNumberList(parent?.getType() === "list" && parent?.getListType() === "number");
    
            if ($isRangeSelection(selection)) {
      const anchorNode = selection.anchor.getNode();
      const element = anchorNode.getParentOrThrow();
      const currentAlign = element.getFormatType ? element.getFormatType() : "left";
      setAlignment(currentAlign);
    } else {
      setAlignment("left");
    }
          });
        });
      }, [editor]);
    
        const handleAlignClick = (alignType) => {
        editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, alignType);
      };
    
    
    
    
       const handleListClick = (type) => {
        if (type === "bullet") {
          if (isBulletList) {
            editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
          } else {
            editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
          }
        } else if (type === "number") {
          if (isNumberList) {
            editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
          } else {
            editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
          }
        }
      };
    
      return (
        <div className='toolbar-style'>
          <button
            style={getButtonStyle(isBold)}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
          >
           <p className="button-bold-style">B</p>
          </button>
    
          <button
            style={getButtonStyle(isItalic)}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
          >
            <p className="button-italic-style">I</p>
          </button>
    
          <button
            style={getButtonStyle(isUnderline)}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
          >
            <p className="button-underline-style">U</p>
          </button>
    
            <button style={getButtonStyle(isBulletList)} onClick={() => handleListClick("bullet")}>
            <p className="button-list-style">•</p>
          </button>
          <button style={getButtonStyle(isNumberList)} onClick={() => handleListClick("number")}>
            <p className="button-list-style">1.</p>
          </button>
    
          <button style={getButtonStyle(alignment === "left")} onClick={() => handleAlignClick("left")}>
          <div className="button-align-style">
              <AiOutlineAlignRight ></AiOutlineAlignRight>
            </div>
          </button>
          <button style={getButtonStyle(alignment === "center")} onClick={() => handleAlignClick("center")}>
           <div className="button-align-style">
              <AiOutlineAlignCenter  ></AiOutlineAlignCenter>
            </div>
          </button>
          <button style={getButtonStyle(alignment === "right")} onClick={() => handleAlignClick("right")}>
            <div className="button-align-style">
              <AiOutlineAlignLeft ></AiOutlineAlignLeft>
            </div>
          </button>
        </div>
      );
    }

    return (
    <Modal
    
      centered
      open={modalWriteArticleOpen}
      onCancel={() => setModalWriteArticleOpen(false)}
      footer={[]}
      width={800} 
        className="centered-modal"
    >
        <div className="article-container">
           
 <div className="article-banner">Foto del articulo</div>
       <div className="article-title-container">
        Ttitulo del arrtículo
       </div>
     <LexicalComposer initialConfig={editorConfig}>
       <div className="editor-container-article">
         <ToolbarPlugin />
         <RichTextPlugin
           contentEditable={<ContentEditable 
            className="editor-input-article"/>}
           placeholder={<div 
           className="editor-placeholder">Write something...</div>}
         />
         <HistoryPlugin />
         <ListPlugin /> 
         <OnChangePlugin onChange={handleEditorChange} />
       </div>
     </LexicalComposer>
     <Button
          className="custom-modal-button"
          key="submit">
          Post article
        </Button>
        </div>
       
          
    </Modal>
  );
};

export default ModalWriteArticle;